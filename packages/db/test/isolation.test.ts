import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { sql } from 'drizzle-orm';
import { withContext } from '../src/context.js';
import { createTestDb, createUser, type TestDb } from './helpers.js';

let db: TestDb;
let userA: string, userB: string, tenantA: string, tenantB: string;

async function provision(userId: string, name: string) {
  return withContext(db.app, { userId }, async (tx) => {
    const r = await tx.execute(sql`SELECT platform.provision_personal_tenant(${userId}::uuid, ${name}) AS id`);
    return (r.rows[0] as { id: string }).id;
  });
}
const q = (ctx: { userId: string; tenantId?: string }, text: string) =>
  withContext(db.app, ctx, async (tx) => (await tx.execute(sql.raw(text))).rows as Record<string, unknown>[]);

beforeAll(async () => {
  db = await createTestDb(1); // single physical connection: forces pool reuse across tenants
  userA = await createUser(db, 'a@example.test');
  userB = await createUser(db, 'b@example.test');
  tenantA = await provision(userA, 'Alice');
  tenantB = await provision(userB, 'Bob');
}, 60_000);
afterAll(async () => { await db?.drop(); });

describe('runtime role hardening', () => {
  it('seekers_app is not superuser, not BYPASSRLS, owns no tables, cannot create in schemas', async () => {
    const r = await db.app.query(`SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = current_user`);
    expect(r.rows[0]).toEqual({ rolsuper: false, rolbypassrls: false });
    const owned = await db.app.query(`SELECT count(*)::int AS n FROM pg_tables WHERE schemaname IN ('auth','platform') AND tableowner = current_user`);
    expect(owned.rows[0].n).toBe(0);
    const c = await db.app.query(`SELECT has_schema_privilege('platform','CREATE') AS p, has_schema_privilege('public','CREATE') AS q`);
    expect(c.rows[0]).toEqual({ p: false, q: false });
  });
  it('every platform table except reference data has RLS enabled and forced with a policy', async () => {
    const r = await db.owner.query(`
      SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity,
             (SELECT count(*) FROM pg_policy p WHERE p.polrelid = c.oid)::int AS policies
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'platform' AND c.relkind = 'r' AND c.relname <> 'tenant_roles'`);
    expect(r.rows.length).toBeGreaterThan(0);
    for (const t of r.rows) expect(t, t.relname).toMatchObject({ relrowsecurity: true, relforcerowsecurity: true });
    for (const t of r.rows) expect(t.policies, t.relname).toBeGreaterThan(0);
  });
  it('app role cannot insert tenants/members directly', async () => {
    await expect(q({ userId: userA, tenantId: tenantA }, `INSERT INTO platform.tenants (name, owner_user_id) VALUES ('x','${userA}')`)).rejects.toThrow();
    await expect(q({ userId: userA, tenantId: tenantA }, `DELETE FROM platform.tenants`)).rejects.toThrow();
  });
});

describe('tenant isolation', () => {
  it('each tenant sees only its own rows', async () => {
    const a = await q({ userId: userA, tenantId: tenantA }, `SELECT tenant_id FROM platform.tenant_preferences`);
    expect(a.map((r) => r.tenant_id)).toEqual([tenantA]);
    const b = await q({ userId: userB, tenantId: tenantB }, `SELECT tenant_id FROM platform.tenant_preferences`);
    expect(b.map((r) => r.tenant_id)).toEqual([tenantB]);
    const t = await q({ userId: userA, tenantId: tenantA }, `SELECT id FROM platform.tenants`);
    expect(t.map((r) => r.id)).toEqual([tenantA]);
  });
  it('A cannot read, update or insert into B by guessing ids', async () => {
    const ctx = { userId: userA, tenantId: tenantA };
    expect(await q(ctx, `SELECT * FROM platform.tenant_preferences WHERE tenant_id='${tenantB}'`)).toHaveLength(0);
    expect(await q(ctx, `UPDATE platform.tenant_preferences SET timezone='X' WHERE tenant_id='${tenantB}' RETURNING id`)).toHaveLength(0);
    expect(await q(ctx, `SELECT * FROM platform.tenant_members WHERE tenant_id='${tenantB}'`)).toHaveLength(0);
    expect(await q(ctx, `SELECT * FROM platform.user_profiles WHERE user_id='${userB}'`)).toHaveLength(0);
    await expect(q(ctx, `INSERT INTO platform.tenant_preferences (tenant_id) VALUES ('${tenantB}')`)).rejects.toThrow();
    const truth = await db.admin.query(`SELECT timezone FROM platform.tenant_preferences WHERE tenant_id=$1`, [tenantB]);
    expect(truth.rows).toEqual([{ timezone: 'UTC' }]); // B's row untouched
  });
  it('documented limit: RLS trusts the server-set context, so the API must derive tenantId from verified membership', async () => {
    // Documented limit: RLS trusts the transaction context. The API must set tenantId only from verified membership.
    const rows = await q({ userId: userA, tenantId: tenantB }, `SELECT tenant_id FROM platform.tenant_preferences`);
    expect(rows.map((r) => r.tenant_id)).toEqual([tenantB]);
  });
  it('missing tenant context returns no tenant data', async () => {
    expect(await q({ userId: userA }, `SELECT * FROM platform.tenant_preferences`)).toHaveLength(0);
  });
  it('malformed context fails safely', async () => {
    await expect(withContext(db.app, { userId: userA, tenantId: "x'; drop" }, async () => 1)).rejects.toThrow('invalid context');
    await expect(db.app.query(`SELECT set_config('app.tenant_id','not-a-uuid',false); SELECT * FROM platform.tenant_preferences`)).rejects.toThrow();
    await db.app.query(`RESET app.tenant_id`);
  });
  it('tenant_id cannot be reassigned', async () => {
    await expect(q({ userId: userA, tenantId: tenantA }, `UPDATE platform.tenant_preferences SET tenant_id='${tenantB}'`)).rejects.toThrow();
  });
});

describe('pool and transaction lifecycle', () => {
  const leak = async () => (await db.app.query(`SELECT current_setting('app.tenant_id', true) AS t, current_setting('app.user_id', true) AS u`)).rows[0];
  it('context never survives commit on a reused connection (pool max=1)', async () => {
    await q({ userId: userA, tenantId: tenantA }, `SELECT 1`);
    expect(await leak()).toSatisfy((r: { t: string | null; u: string | null }) => !r.t && !r.u);
    const b = await q({ userId: userB, tenantId: tenantB }, `SELECT tenant_id FROM platform.tenant_preferences`);
    expect(b.map((r) => r.tenant_id)).toEqual([tenantB]);
  });
  it('context never survives rollback / handler exception', async () => {
    await expect(withContext(db.app, { userId: userA, tenantId: tenantA }, async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    expect(await leak()).toSatisfy((r: { t: string | null; u: string | null }) => !r.t && !r.u);
    await expect(q({ userId: userA, tenantId: tenantA }, `SELECT 1/0`)).rejects.toThrow();
    expect(await leak()).toSatisfy((r: { t: string | null; u: string | null }) => !r.t && !r.u);
  });
  it('concurrent requests for distinct tenants never cross', async () => {
    const jobs = Array.from({ length: 40 }, (_, i) => {
      const [u, t] = i % 2 ? [userA, tenantA] : [userB, tenantB];
      return q({ userId: u, tenantId: t }, `SELECT tenant_id FROM platform.tenant_preferences`).then((r) => ({ t, got: r.map((x) => x.tenant_id) }));
    });
    for (const r of await Promise.all(jobs)) expect(r.got).toEqual([r.t]);
  });
});

describe('provisioning', () => {
  it('is idempotent: one personal tenant per user', async () => {
    expect(await provision(userA, 'Alice')).toBe(tenantA);
    const r = await db.admin.query(`SELECT count(*)::int n FROM platform.tenants WHERE owner_user_id=$1`, [userA]);
    expect(r.rows[0].n).toBe(1);
  });
  it('rejects provisioning for a different user than the authenticated one', async () => {
    await expect(withContext(db.app, { userId: userA }, (tx) => tx.execute(sql`SELECT platform.provision_personal_tenant(${userB}::uuid, 'x')`))).rejects.toThrow();
  });
  it('creates membership, profile and preferences atomically and restores caller context', async () => {
    const userC = await createUser(db, 'c@example.test');
    const out = await withContext(db.app, { userId: userC }, async (tx) => {
      const id = ((await tx.execute(sql`SELECT platform.provision_personal_tenant(${userC}::uuid, 'Carol') AS id`)).rows[0] as { id: string }).id;
      const ctx = (await tx.execute(sql`SELECT current_setting('app.tenant_id', true) AS t`)).rows[0] as { t: string };
      return { id, restored: ctx.t };
    });
    expect(out.restored).toBe('');
    const truth = await db.admin.query(`SELECT (SELECT count(*) FROM platform.tenant_members WHERE tenant_id=$1)::int m, (SELECT count(*) FROM platform.tenant_preferences WHERE tenant_id=$1)::int p, (SELECT count(*) FROM platform.user_profiles WHERE user_id=$2)::int u`, [out.id, userC]);
    expect(truth.rows[0]).toEqual({ m: 1, p: 1, u: 1 });
    const owner = await db.owner.query(`SELECT count(*)::int n FROM platform.tenants`); // FORCE RLS binds the owner too
    expect(owner.rows[0].n).toBe(0);
    const rows = await q({ userId: userC, tenantId: out.id }, `SELECT (SELECT count(*) FROM platform.tenant_members)::int m, (SELECT count(*) FROM platform.tenant_preferences)::int p, (SELECT count(*) FROM platform.user_profiles)::int u`);
    expect(rows[0]).toEqual({ m: 1, p: 1, u: 1 });
  });
});

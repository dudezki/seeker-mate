import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { ConsoleMailer } from '../src/mailer.js';
import { createTestDb, type TestDb } from '../../../packages/db/test/helpers.js';

let db: TestDb;
let agent: Parameters<typeof request>[0];
let close: () => Promise<void>;
const mailer = new ConsoleMailer('test');
const PW = 'correct horse battery staple';
const ORIGIN = 'http://localhost:3000';
const dbUrl = () => `postgresql://seekers_app:test_app_pw@localhost:5433/${db.name}`;

async function signUpAndVerify(email: string) {
  const r = await request(agent).post('/api/auth/sign-up/email').set('Origin', ORIGIN).send({ email, password: PW, name: email.split('@')[0] });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
  const mail = mailer.outbox.filter((m) => m.to === email).at(-1)!;
  const link = new URL(mail.text.match(/https?:\/\/\S+/)![0]);
  await request(agent).get(link.pathname + link.search).set('Origin', ORIGIN);
  const s = await request(agent).post('/api/auth/sign-in/email').set('Origin', ORIGIN).send({ email, password: PW });
  expect(s.status, JSON.stringify(s.body)).toBe(200);
  return (s.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
}

beforeAll(async () => {
  db = await createTestDb(5);
  const { app, pool } = await createApp({
    config: { NODE_ENV: 'test', PORT: 0, DATABASE_URL_APP: dbUrl(), BETTER_AUTH_SECRET: 'x'.repeat(40), BETTER_AUTH_URL: ORIGIN, WEB_ORIGIN: 'http://localhost:5173' },
    mailer,
  });
  await app.init();
  agent = app.getHttpServer();
  close = async () => { await app.close(); await pool.end(); };
}, 60_000);
afterAll(async () => { await close?.(); await db?.drop(); });

describe('auth + tenant provisioning', () => {
  it('rejects unauthenticated access', async () => {
    expect((await request(agent).get('/api/me')).status).toBe(401);
    expect((await request(agent).get('/api/health')).status).toBe(200);
  });
  it('blocks sign-in before email verification', async () => {
    await request(agent).post('/api/auth/sign-up/email').set('Origin', ORIGIN).send({ email: 'unv@example.test', password: PW, name: 'unv' });
    const s = await request(agent).post('/api/auth/sign-in/email').set('Origin', ORIGIN).send({ email: 'unv@example.test', password: PW });
    expect(s.status).toBe(403);
  });
  it('rejects weak passwords', async () => {
    const r = await request(agent).post('/api/auth/sign-up/email').set('Origin', ORIGIN).send({ email: 'weak@example.test', password: 'short', name: 'weak' });
    expect(r.status).toBeGreaterThanOrEqual(400);
  });
  it('registration provisions exactly one private personal tenant; each user sees only their own', async () => {
    const cookieA = await signUpAndVerify('alice@example.test');
    const cookieB = await signUpAndVerify('bob@example.test');
    const a = await request(agent).get('/api/me').set('Cookie', cookieA);
    const b = await request(agent).get('/api/me').set('Cookie', cookieB);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(a.body.tenant.tenant_id).not.toBe(b.body.tenant.tenant_id);
    expect(a.body.tenant.tenant_name).toBe('alice');
    const n = await db.admin.query(`SELECT count(*)::int n FROM platform.tenants WHERE owner_user_id IN (SELECT id FROM auth.users WHERE email IN ('alice@example.test','bob@example.test'))`);
    expect(n.rows[0].n).toBe(2);
  });
  it('rejects names over 255 chars cleanly without leaving an orphan user', async () => {
    const r = await request(agent).post('/api/auth/sign-up/email').set('Origin', ORIGIN).send({ email: 'toolong@example.test', password: PW, name: 'n'.repeat(300) });
    expect(r.status).toBeGreaterThanOrEqual(400);
    const n = await db.admin.query(`SELECT count(*)::int n FROM auth.users WHERE email='toolong@example.test'`);
    expect(n.rows[0].n).toBe(0);
  });
  it('provisions a tenant even when the display name exceeds 150 characters', async () => {
    const r = await request(agent).post('/api/auth/sign-up/email').set('Origin', ORIGIN).send({ email: 'long@example.test', password: PW, name: 'n'.repeat(200) });
    expect(r.status, JSON.stringify(r.body)).toBeLessThan(400);
    const n = await db.admin.query(`SELECT count(*)::int n FROM platform.tenants t JOIN auth.users u ON u.id=t.owner_user_id WHERE u.email='long@example.test'`);
    expect(n.rows[0].n).toBe(1);
  });
  it('duplicate sign-up does not create a second tenant', async () => {
    const r = await request(agent).post('/api/auth/sign-up/email').set('Origin', ORIGIN).send({ email: 'alice@example.test', password: PW, name: 'alice' });
    console.log('duplicate sign-up status', r.status);
    const n = await db.admin.query(`SELECT count(*)::int n FROM platform.tenants t JOIN auth.users u ON u.id=t.owner_user_id WHERE u.email='alice@example.test'`);
    expect(n.rows[0].n).toBe(1);
  });
  it('rate-limits repeated failed sign-ins', async () => {
    const codes: number[] = [];
    for (let i = 0; i < 8; i++) codes.push((await request(agent).post('/api/auth/sign-in/email').set('Origin', ORIGIN).set('X-Forwarded-For', '203.0.113.9').send({ email: 'alice@example.test', password: 'wrong wrong wrong 1' })).status);
    expect(codes).toContain(429);
  });
  it('sets hardened security headers', async () => {
    const r = await request(agent).get('/api/health');
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['x-powered-by']).toBeUndefined();
    expect(r.headers['cache-control']).toBe('no-store');
  });
});

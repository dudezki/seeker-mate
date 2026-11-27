import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { migrate } from '../scripts/migrate.js';

const SUPER = process.env.PG_SUPER_URL ?? 'postgresql://postgres:postgres_dev_only@localhost:5433/postgres';
const OWNER_PW = 'test_owner_pw';
const APP_PW = 'test_app_pw';

export interface TestDb { name: string; owner: pg.Pool; app: pg.Pool; admin: pg.Pool; drop: () => Promise<void> }

function url(user: string, pw: string, db: string) {
  const u = new URL(SUPER); u.username = user; u.password = pw; u.pathname = `/${db}`; return u.toString();
}

export async function createTestDb(appMax = 5): Promise<TestDb> {
  const name = `seekers_test_${randomBytes(4).toString('hex')}`;
  if (!['localhost', '127.0.0.1'].includes(new URL(SUPER).hostname)) throw new Error('DB tests only run against a local throwaway cluster');
  const su = new pg.Client({ connectionString: SUPER });
  await su.connect();
  await su.query(`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='seekers_owner') THEN CREATE ROLE seekers_owner LOGIN PASSWORD '${OWNER_PW}' NOSUPERUSER NOBYPASSRLS; END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='seekers_app') THEN CREATE ROLE seekers_app LOGIN PASSWORD '${APP_PW}' NOSUPERUSER NOBYPASSRLS NOINHERIT; END IF;
  END $$`);
  // Local throwaway cluster only: reset role passwords to the test values so runs are repeatable.
  await su.query(`ALTER ROLE seekers_owner PASSWORD '${OWNER_PW}'; ALTER ROLE seekers_app PASSWORD '${APP_PW}'`);
  await su.query(`CREATE DATABASE ${name} OWNER seekers_owner`);
  await su.end();
  const su2 = new pg.Client({ connectionString: url('postgres', new URL(SUPER).password, name) });
  await su2.connect();
  await su2.query(`REVOKE ALL ON SCHEMA public FROM PUBLIC; REVOKE ALL ON DATABASE ${name} FROM PUBLIC; GRANT CONNECT ON DATABASE ${name} TO seekers_app, seekers_owner`);
  await su2.end();
  await migrate(url('seekers_owner', OWNER_PW, name));
  const owner = new pg.Pool({ connectionString: url('seekers_owner', OWNER_PW, name), max: 2 });
  const app = new pg.Pool({ connectionString: url('seekers_app', APP_PW, name), max: appMax });
  const admin = new pg.Pool({ connectionString: url('postgres', new URL(SUPER).password, name), max: 1 }); // superuser: ground-truth checks only
  return {
    name, owner, app, admin,
    drop: async () => {
      await app.end(); await owner.end(); await admin.end();
      const s = new pg.Client({ connectionString: SUPER }); await s.connect();
      await s.query(`DROP DATABASE ${name} WITH (FORCE)`); await s.end();
    },
  };
}

export async function createUser(db: TestDb, email: string): Promise<string> {
  const r = await db.owner.query(`INSERT INTO auth.users (name, email) VALUES ($1, $2) RETURNING id`, [email.split('@')[0], email]);
  return r.rows[0].id;
}

import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import type { Pool } from 'pg';

export type Db = NodePgDatabase<Record<string, never>>;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface RequestContext { userId: string; tenantId?: string }

/**
 * Runs `fn` in one transaction with trusted, transaction-local context (set_config(..., true)).
 * Context is cleared automatically at COMMIT/ROLLBACK, so pooled connections never carry it over.
 * Callers must derive userId/tenantId from the authenticated session and current membership,
 * never from client input.
 */
export async function withContext<T>(pool: Pool, ctx: RequestContext, fn: (tx: Db) => Promise<T>): Promise<T> {
  if (!UUID_RE.test(ctx.userId) || (ctx.tenantId !== undefined && !UUID_RE.test(ctx.tenantId))) {
    throw new Error('invalid context identifiers');
  }
  const db = drizzle(pool);
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.user_id', ${ctx.userId}, true), set_config('app.tenant_id', ${ctx.tenantId ?? ''}, true)`);
    return fn(tx as unknown as Db);
  });
}

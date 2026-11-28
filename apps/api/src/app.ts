import 'reflect-metadata';
import { Controller, Get, Global, Inject, Injectable, Module, UnauthorizedException, ForbiddenException, type CanActivate, type ExecutionContext, UseGuards, Req } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler, fromNodeHeaders } from 'better-auth/node';
import express from 'express';
import pg from 'pg';
import { withContext, sql } from '@seekers/db';
import { createAuth, type Auth } from './auth.js';
import { loadConfig, type Config } from './config.js';
import { ConsoleMailer, type Mailer } from './mailer.js';

export const POOL = 'PG_POOL_APP';
export const AUTH = 'AUTH';

interface AuthedRequest extends express.Request { ctx?: { userId: string; tenantId: string } }

/** Authenticates via Better Auth session, then resolves the tenant from CURRENT active membership (never from client input). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(@Inject(AUTH) private readonly auth: Auth, @Inject(POOL) private readonly pool: pg.Pool) {}
  async canActivate(c: ExecutionContext) {
    const req = c.switchToHttp().getRequest<AuthedRequest>();
    const session = await this.auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) throw new UnauthorizedException();
    const userId = session.user.id;
    const rows = await withContext(this.pool, { userId }, async (tx) =>
      (await tx.execute(sql`SELECT m.tenant_id FROM platform.tenant_members m JOIN platform.tenants t ON t.id = m.tenant_id
                            WHERE m.user_id = ${userId}::uuid AND m.status = 'active' AND t.status = 'active' ORDER BY m.created_at LIMIT 1`)).rows as { tenant_id: string }[],
    );
    if (!rows[0]) throw new ForbiddenException('no active tenant membership');
    req.ctx = { userId, tenantId: rows[0].tenant_id };
    return true;
  }
}

@Controller('api')
export class MeController {
  constructor(@Inject(POOL) private readonly pool: pg.Pool) {}
  @Get('health') health() { return { status: 'ok' }; }

  @Get('me') @UseGuards(SessionGuard)
  async me(@Req() req: AuthedRequest) {
    const { userId, tenantId } = req.ctx!;
    return withContext(this.pool, { userId, tenantId }, async (tx) => {
      const r = (await tx.execute(sql`SELECT t.id AS tenant_id, t.name AS tenant_name, p.timezone, p.locale
        FROM platform.tenants t JOIN platform.tenant_preferences p ON p.tenant_id = t.id`)).rows as Record<string, string>[];
      return { userId, tenant: r[0] ?? null };
    });
  }
}

@Module({ controllers: [MeController], providers: [SessionGuard] })
class ApiModule {}

export interface AppDeps { config?: Config; pool?: pg.Pool; mailer?: Mailer }

export async function createApp(deps: AppDeps = {}) {
  const config = deps.config ?? loadConfig();
  const pool = deps.pool ?? new pg.Pool({ connectionString: config.DATABASE_URL_APP, max: 10 });
  const mailer = deps.mailer ?? new ConsoleMailer(config.NODE_ENV);
  const auth = createAuth(pool, config, mailer);

  @Global()
  @Module({ providers: [{ provide: POOL, useValue: pool }, { provide: AUTH, useValue: auth }], exports: [POOL, AUTH] })
  class DepsModule {}
  @Module({ imports: [DepsModule, ApiModule] })
  class RootModule {}

  const app = await NestFactory.create<NestExpressApplication>(RootModule, { bodyParser: false, logger: config.NODE_ENV === 'test' ? false : undefined });
  app.disable('x-powered-by');
  app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    if (req.url.startsWith('/api/')) res.setHeader('Cache-Control', 'no-store');
    if (config.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  });
  // Better Auth must see the raw body, so mount it before the JSON parser.
  const authHandler = toNodeHandler(auth);
  app.use((req: express.Request, res: express.Response, next: express.NextFunction) => (req.url.startsWith('/api/auth/') ? authHandler(req, res) : next()));
  app.use(express.json({ limit: '100kb' }));
  return { app, pool, auth, mailer };
}

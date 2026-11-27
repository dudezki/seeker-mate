import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useSessionStore } from './session';

const res = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status }));

describe('session store', () => {
  beforeEach(() => setActivePinia(createPinia()));

  it('treats 401 as signed out without an error banner', async () => {
    vi.stubGlobal('fetch', vi.fn(() => res(401, {})));
    const s = useSessionStore(); await s.load();
    expect(s.isAuthenticated).toBe(false); expect(s.error).toBe(''); expect(s.loaded).toBe(true);
  });
  it('loads the current user and resets all state on sign-out', async () => {
    const f = vi.fn().mockImplementationOnce(() => res(200, { userId: 'u', tenant: { tenant_id: 't', tenant_name: 'n', timezone: 'UTC', locale: 'en' } })).mockImplementation(() => res(200, {}));
    vi.stubGlobal('fetch', f);
    const s = useSessionStore(); await s.load();
    expect(s.isAuthenticated).toBe(true);
    await s.signOut();
    expect(s.me).toBeNull();
  });
});

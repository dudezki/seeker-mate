import { defineStore } from 'pinia';
import { api, ApiError } from '../lib/api';

interface Me { userId: string; tenant: { tenant_id: string; tenant_name: string; timezone: string; locale: string } | null }

// Client-side convenience only. The server authorizes every request; nothing secret is persisted in browser storage.
export const useSessionStore = defineStore('session', {
  state: () => ({ me: null as Me | null, loaded: false, loading: false, error: '' }),
  getters: { isAuthenticated: (s) => s.me !== null },
  actions: {
    async load() {
      this.loading = true;
      try { this.me = await api<Me>('/api/me'); }
      catch (e) { this.me = null; if (!(e instanceof ApiError && (e.status === 401 || e.status === 403))) this.error = 'Could not reach the server.'; }
      finally { this.loaded = true; this.loading = false; }
    },
    async signIn(email: string, password: string) {
      await api('/api/auth/sign-in/email', { method: 'POST', body: JSON.stringify({ email, password }) });
      await this.load();
    },
    async signUp(name: string, email: string, password: string) {
      await api('/api/auth/sign-up/email', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    },
    async signOut() {
      try { await api('/api/auth/sign-out', { method: 'POST', body: '{}' }); } finally { this.$reset(); this.loaded = true; }
    },
  },
});

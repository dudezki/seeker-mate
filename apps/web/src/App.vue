<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useSessionStore } from './stores/session';
const session = useSessionStore();
const router = useRouter();
async function signOut() { await session.signOut(); await router.push('/sign-in'); }
</script>

<template>
  <div class="min-h-screen bg-surface text-ink">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-white">Skip to content</a>
    <header class="border-b border-line">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <span class="text-lg font-semibold tracking-tight">Seekers</span>
        <nav v-if="session.isAuthenticated" aria-label="Account" class="flex items-center gap-4 text-sm">
          <RouterLink to="/overview" class="hover:underline">Overview</RouterLink>
          <button type="button" class="rounded border border-line px-3 py-1.5 hover:bg-gray-50" @click="signOut">Sign out</button>
        </nav>
      </div>
    </header>
    <main id="main" class="mx-auto max-w-5xl px-4 py-8"><RouterView /></main>
  </div>
</template>

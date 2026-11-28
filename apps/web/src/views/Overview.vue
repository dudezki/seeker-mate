<script setup lang="ts">
import { useSessionStore } from '../stores/session';
const session = useSessionStore();
</script>
<template>
  <section aria-labelledby="h">
    <h1 id="h" class="text-2xl font-semibold">Overview</h1>
    <p v-if="session.me?.tenant" class="mt-2 text-muted">Private workspace: {{ session.me.tenant.tenant_name }}</p>
    <p class="mt-6 text-muted">Companies, people and your career pipeline arrive in the next phases.</p>
  </section>
</template>

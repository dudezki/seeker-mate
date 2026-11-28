<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '../stores/session';
import { ApiError } from '../lib/api';

const session = useSessionStore();
const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const notice = ref('');
const busy = ref(false);
const isSignUp = true;

async function submit() {
  error.value = ''; notice.value = ''; busy.value = true;
  try {
    await session.signUp(name.value, email.value, password.value);
    if (isSignUp) notice.value = 'Check your email to verify your address, then sign in.';
    else await router.push('/overview');
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Something went wrong. Try again.';
  } finally { busy.value = false; }
}
</script>

<template>
  <section class="mx-auto max-w-sm" aria-labelledby="h">
    <h1 id="h" class="text-2xl font-semibold">Create your account</h1>
    <form class="mt-6 space-y-4" novalidate @submit.prevent="submit">
      <div><label for="name" class="block text-sm font-medium">Name</label>
        <input id="name" v-model="name" required autocomplete="name" class="mt-1 w-full rounded border border-line px-3 py-2" /></div>
      <div><label for="email" class="block text-sm font-medium">Email</label>
        <input id="email" v-model="email" type="email" required autocomplete="email" class="mt-1 w-full rounded border border-line px-3 py-2" /></div>
      <div><label for="password" class="block text-sm font-medium">Password</label>
        <input id="password" v-model="password" type="password" required minlength="12" autocomplete="new-password" class="mt-1 w-full rounded border border-line px-3 py-2" />
        <p v-if="isSignUp" class="mt-1 text-xs text-muted">At least 12 characters.</p></div>
      <p role="alert" class="text-sm text-danger" :hidden="!error">{{ error }}</p>
      <p role="status" class="text-sm text-brand-strong" :hidden="!notice">{{ notice }}</p>
      <button type="submit" :disabled="busy" class="w-full rounded bg-brand px-3 py-2 font-medium text-white hover:bg-brand-strong disabled:opacity-60">Create your account</button>
    </form>
    <p class="mt-4 text-sm text-muted"><RouterLink to="/sign-in" class="text-brand underline">Sign in</RouterLink></p>
  </section>
</template>

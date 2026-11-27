import { createRouter, createWebHistory } from 'vue-router';
import { useSessionStore } from './stores/session';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/overview' },
    { path: '/overview', component: () => import('./views/Overview.vue'), meta: { auth: true } },
    { path: '/sign-in', component: () => import('./views/SignIn.vue') },
    { path: '/sign-up', component: () => import('./views/SignUp.vue') },
    { path: '/:pathMatch(.*)*', component: () => import('./views/NotFound.vue') },
  ],
});

router.beforeEach(async (to) => {
  const session = useSessionStore();
  if (!session.loaded) await session.load();
  if (to.meta.auth && !session.isAuthenticated) return '/sign-in';
  if ((to.path === '/sign-in' || to.path === '/sign-up') && session.isAuthenticated) return '/overview';
});

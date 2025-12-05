import { createRouter, createWebHistory } from 'vue-router';
import { routes } from './routes';
import { useAuthStore } from '../store/auth';

const base = '/dx/manage';
console.log(base);

const router = createRouter({
  history: createWebHistory(base),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.path !== '/login' && !auth.token) return '/login';
  if (auth.token && !auth.profileLoaded) {
    auth.logout();
    return '/login';
  }
  if (to.path === '/login' && auth.token) return '/dashboard';
});

export default router;


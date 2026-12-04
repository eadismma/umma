import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCatalogStore } from '../stores/catalog';
import { applyHead, getPageSeo } from '../seo';
import { routes } from './routes';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  // As páginas públicas não esperam pela autenticação.
  const isPublic = ['home', 'catalog', 'course-detail', 'terms', 'privacy', 'not-found'].includes(String(to.name));
  if (!isPublic && !authStore.ready) {
    await authStore.initAuth();
  }

  if (to.meta.requiresAuth && !authStore.isSignedIn) {
    return { path: '/entrar', query: { redirect: to.fullPath } };
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return { path: '/painel' };
  }

  if (to.meta.requiresTeacher && !authStore.isTeacher && !authStore.isAdmin) {
    return { path: '/painel' };
  }

  return true;
});

router.afterEach((to) => {
  const catalog = useCatalogStore();
  const course = catalog.getCourseBySlug(String(to.params.slug || ''));
  applyHead(getPageSeo(String(to.name), to.path, course, catalog.settings));
});

export default router;

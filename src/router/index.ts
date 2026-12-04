import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue')
    },
    {
      path: '/catalogo',
      name: 'catalog',
      component: () => import('../views/CatalogView.vue')
    },
    {
      path: '/curso/:slug',
      name: 'course-detail',
      component: () => import('../views/CourseDetailView.vue')
    },
    {
      path: '/curso/:slug/aula/:lessonId?',
      name: 'lesson-player',
      component: () => import('../views/LessonPlayerView.vue')
    },
    {
      path: '/entrar',
      name: 'login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/painel',
      name: 'student-dashboard',
      meta: { requiresAuth: true },
      component: () => import('../views/StudentDashboardView.vue')
    },
    {
      path: '/professor',
      name: 'teacher-dashboard',
      meta: { requiresAuth: true, requiresTeacher: true },
      component: () => import('../views/TeacherDashboardView.vue')
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      meta: { requiresAuth: true, requiresAdmin: true },
      component: () => import('../views/AdminDashboardView.vue')
    },
    {
      path: '/verificar/:code?',
      name: 'verify-certificate',
      component: () => import('../views/VerifyCertificateView.vue')
    },
    {
      path: '/termos',
      name: 'terms',
      component: () => import('../views/TermsView.vue')
    },
    {
      path: '/privacidade',
      name: 'privacy',
      component: () => import('../views/PrivacyView.vue')
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  if (!authStore.ready) {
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

export default router;

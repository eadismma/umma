import type { RouteRecordRaw } from 'vue-router';

export const routes: RouteRecordRaw[] = [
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
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue')
  }
];

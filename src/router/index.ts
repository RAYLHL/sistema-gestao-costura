import { createRouter, createWebHistory } from 'vue-router';
import DashboardPage from '@/pages/DashboardPage.vue';
import RegisterBatchPage from '@/pages/RegisterBatchPage.vue';
import HistoryPage from '@/pages/HistoryPage.vue';
import CashOutflowsPage from '@/pages/CashOutflowsPage.vue';
import SettingsPage from '@/pages/SettingsPage.vue';
import LoginPage from '@/pages/LoginPage.vue';
import { authService } from '@/services/authService';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginPage,
      meta: { title: 'Login', public: true }
    },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardPage,
      meta: { title: 'Dashboard', requiresAuth: true }
    },
    {
      path: '/registrar',
      name: 'register',
      component: RegisterBatchPage,
      meta: { title: 'Registrar Lote', requiresAuth: true }
    },
    {
      path: '/historico',
      name: 'history',
      component: HistoryPage,
      meta: { title: 'Histórico de Lotes', requiresAuth: true }
    },
    {
      path: '/saidas',
      name: 'outflows',
      component: CashOutflowsPage,
      meta: { title: 'Saídas de Caixa', requiresAuth: true }
    },
    {
      path: '/configuracoes',
      name: 'settings',
      component: SettingsPage,
      meta: { title: 'Configurações', requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],
  scrollBehavior() {
    return { top: 0 };
  }
});

router.beforeEach((to) => {
  const authenticated = authService.isAuthenticated();

  if (to.meta.requiresAuth && !authenticated) {
    return { name: 'login' };
  }

  if (to.name === 'login' && authenticated) {
    return { name: 'dashboard' };
  }

  return true;
});

export default router;

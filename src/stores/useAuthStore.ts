import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { AuthSession, LoginCredentials } from '@/types';
import { authService } from '@/services/authService';

export const useAuthStore = defineStore('auth', () => {
  const session = ref<AuthSession | null>(authService.getSession());
  const isLoading = ref(false);
  const errorMessage = ref('');

  const isAuthenticated = computed(() => session.value !== null);
  const currentUsername = computed(() => session.value?.username || '');

  function hydrateSession() {
    session.value = authService.getSession();
  }

  async function login(credentials: LoginCredentials): Promise<boolean> {
    errorMessage.value = '';
    isLoading.value = true;
    try {
      const createdSession = await authService.login(credentials);
      session.value = createdSession;
      return true;
    } catch (error) {
      errorMessage.value =
        error instanceof Error ? error.message : 'Não foi possível autenticar.';
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  async function logout(): Promise<void> {
    await authService.logout();
    session.value = null;
    errorMessage.value = '';
  }

  return {
    session,
    isLoading,
    errorMessage,
    isAuthenticated,
    currentUsername,
    hydrateSession,
    login,
    logout
  };
});

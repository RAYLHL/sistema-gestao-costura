<template>
  <div class="login-wrapper">
    <div class="app-card login-card">
      <div class="login-brand">
        <div class="login-logo">
          <Scissors :size="24" stroke-width="2.4" />
        </div>
        <h1>AteliêFlow</h1>
        <p>Gestão de Facção de Costura</p>
      </div>

      <div v-if="authStore.errorMessage" class="login-error" role="alert">
        <AlertCircle :size="18" />
        <span>{{ authStore.errorMessage }}</span>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div>
          <label for="login-user" class="form-label">Usuário</label>
          <input
            id="login-user"
            v-model="username"
            type="text"
            autocomplete="username"
            class="form-control"
            placeholder="Digite seu usuário"
            required
          />
        </div>

        <div>
          <label for="login-pass" class="form-label">Senha</label>
          <div class="password-field">
            <input
              id="login-pass"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              class="form-control password-input"
              placeholder="Digite sua senha"
              required
            />
            <button
              type="button"
              class="toggle-pass-btn"
              @click="showPassword = !showPassword"
              :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
            >
              <EyeOff v-if="showPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </div>
        </div>

        <button type="submit" class="btn-accent login-submit" :disabled="authStore.isLoading">
          <Loader2 v-if="authStore.isLoading" :size="18" class="spin-icon" />
          <LogIn v-else :size="18" />
          <span>{{ authStore.isLoading ? 'Autenticando...' : 'Entrar no sistema' }}</span>
        </button>
      </form>

      <div class="login-hint">
        <span>Acesso inicial MVP:</span>
        <code>admin</code> / <code>admin123</code>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Scissors, Eye, EyeOff, LogIn, AlertCircle, Loader2 } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/useAuthStore';

const router = useRouter();
const authStore = useAuthStore();

const username = ref('');
const password = ref('');
const showPassword = ref(false);

async function handleLogin() {
  const ok = await authStore.login({
    username: username.value,
    password: password.value
  });

  if (ok) {
    router.push({ name: 'dashboard' });
  }
}
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background-color: var(--bg-app);
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
  box-shadow: var(--shadow-md);
}

.login-brand {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.login-logo {
  width: 48px;
  height: 48px;
  border-radius: 13px;
  background-color: var(--accent-color);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.35rem;
}

html.dark-theme .login-logo {
  color: #09090b;
}

.login-brand h1 {
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.login-brand p {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.login-error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 0.9rem;
  border-radius: var(--radius-sm);
  background-color: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #ef4444;
  font-size: 0.84rem;
  font-weight: 600;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.password-field {
  position: relative;
}

.password-input {
  padding-right: 2.75rem;
}

.toggle-pass-btn {
  position: absolute;
  right: 0.65rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem;
}

.login-submit {
  width: 100%;
  margin-top: 0.35rem;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.login-hint {
  text-align: center;
  font-size: 0.78rem;
  color: var(--text-muted);
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
}

.login-hint code {
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  padding: 0.1rem 0.4rem;
  border-radius: 5px;
  color: var(--text-primary);
  font-weight: 600;
}
</style>

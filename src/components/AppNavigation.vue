<template>
  <!-- Sidebar Fixa para Desktop -->
  <aside class="desktop-sidebar" aria-label="Menu principal">
    <div class="brand-header">
      <div class="brand-logo">
        <Scissors :size="20" stroke-width="2.4" />
      </div>
      <div>
        <span class="brand-name">AteliêFlow</span>
        <span class="brand-tag">Gestão de Facção</span>
      </div>
    </div>

    <nav class="sidebar-nav">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="sidebar-link"
        active-class="is-active"
      >
        <component :is="item.icon" :size="20" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar-footer">
      <button
        type="button"
        class="theme-quick-btn"
        @click="settingsStore.toggleTheme()"
        :title="settingsStore.theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'"
      >
        <Sun v-if="settingsStore.theme === 'dark'" :size="18" />
        <Moon v-else :size="18" />
        <span>{{ settingsStore.theme === 'dark' ? 'Tema Claro' : 'Tema Escuro' }}</span>
      </button>

      <button type="button" class="logout-sidebar-btn" @click="handleLogout">
        <LogOut :size="18" />
        <span>Sair ({{ authStore.currentUsername }})</span>
      </button>
    </div>
  </aside>

  <!-- Header Superior Compacto Mobile -->
  <header class="mobile-topbar">
    <div class="mobile-brand">
      <div class="brand-logo sm">
        <Scissors :size="16" stroke-width="2.4" />
      </div>
      <span class="brand-name">AteliêFlow</span>
    </div>
    <div class="mobile-topbar-actions">
      <button
        type="button"
        class="mobile-icon-btn"
        @click="settingsStore.toggleTheme()"
        aria-label="Alternar tema"
      >
        <Sun v-if="settingsStore.theme === 'dark'" :size="18" />
        <Moon v-else :size="18" />
      </button>
      <button
        type="button"
        class="mobile-icon-btn danger"
        @click="handleLogout"
        aria-label="Sair da conta"
        title="Sair"
      >
        <LogOut :size="18" />
      </button>
    </div>
  </header>

  <!-- Bottom Navigation Mobile (5 itens principais) -->
  <nav class="mobile-bottom-nav" aria-label="Navegação inferior">
    <RouterLink
      v-for="item in navItems"
      :key="item.to"
      :to="item.to"
      class="bottom-nav-item"
      active-class="is-active"
    >
      <component :is="item.icon" :size="20" />
      <span>{{ item.shortLabel }}</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  ArrowDownCircle,
  Settings,
  Scissors,
  Sun,
  Moon,
  LogOut
} from 'lucide-vue-next';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useAuthStore } from '@/stores/useAuthStore';

const router = useRouter();
const settingsStore = useSettingsStore();
const authStore = useAuthStore();

const navItems = [
  { to: '/', label: 'Dashboard', shortLabel: 'Início', icon: LayoutDashboard },
  { to: '/registrar', label: 'Registrar lote', shortLabel: 'Lote', icon: PlusCircle },
  { to: '/historico', label: 'Histórico de lotes', shortLabel: 'Histórico', icon: History },
  { to: '/saidas', label: 'Saídas de Caixa', shortLabel: 'Saídas', icon: ArrowDownCircle },
  { to: '/configuracoes', label: 'Configurações', shortLabel: 'Ajustes', icon: Settings }
];

async function handleLogout() {
  await authStore.logout();
  router.push({ name: 'login' });
}
</script>

<style scoped>
.desktop-sidebar {
  display: none;
}

.mobile-topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 56px;
  padding: 0 1rem;
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mobile-brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.mobile-topbar-actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.mobile-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--bg-surface-subtle);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.mobile-icon-btn.danger {
  color: #ef4444;
}

.mobile-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
  height: var(--bottom-nav-height);
  background-color: var(--bg-surface);
  border-top: 1px solid var(--border-color);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 0.25rem 0.2rem env(safe-area-inset-bottom, 0.25rem);
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 0.68rem;
  font-weight: 500;
  border-radius: var(--radius-sm);
  transition: color 0.15s ease, background-color 0.15s ease;
}

.bottom-nav-item.is-active {
  color: var(--accent-color);
  font-weight: 700;
}

.brand-logo {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background-color: var(--accent-color);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

html.dark-theme .brand-logo {
  color: #09090b;
}

.brand-logo.sm {
  width: 32px;
  height: 32px;
  border-radius: 8px;
}

.brand-name {
  display: block;
  font-weight: 800;
  font-size: 1.05rem;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  line-height: 1.2;
}

.brand-tag {
  display: block;
  font-size: 0.72rem;
  color: var(--text-secondary);
}

@media (min-width: 900px) {
  .mobile-topbar,
  .mobile-bottom-nav {
    display: none;
  }

  .desktop-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: var(--sidebar-width);
    background-color: var(--bg-surface);
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    padding: 1.5rem 1rem;
    z-index: 40;
  }

  .brand-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0 0.5rem 1.5rem;
    border-bottom: 1px solid var(--border-color);
    margin-bottom: 1.25rem;
  }

  .sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    flex: 1;
  }

  .sidebar-link {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-md);
    text-decoration: none;
    color: var(--text-secondary);
    font-weight: 500;
    font-size: 0.925rem;
    transition: all 0.15s ease;
  }

  .sidebar-link:hover {
    background-color: var(--bg-hover);
    color: var(--text-primary);
  }

  .sidebar-link.is-active {
    background-color: rgba(var(--accent-rgb), 0.12);
    color: var(--accent-color);
    font-weight: 700;
  }

  .sidebar-footer {
    padding-top: 1rem;
    border-top: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .theme-quick-btn,
  .logout-sidebar-btn {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.68rem 0.9rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    background-color: var(--bg-surface-subtle);
    color: var(--text-primary);
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .theme-quick-btn:hover {
    background-color: var(--bg-hover);
  }

  .logout-sidebar-btn {
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.25);
    background-color: rgba(239, 68, 68, 0.06);
  }

  .logout-sidebar-btn:hover {
    background-color: rgba(239, 68, 68, 0.14);
  }
}
</style>

<template>
  <div v-if="isPublicRoute" class="public-shell">
    <RouterView />
  </div>

  <div v-else class="app-shell">
    <AppNavigation />
    <main class="app-main">
      <div class="main-container">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import AppNavigation from '@/components/AppNavigation.vue';
import { useBatchStore } from '@/stores/useBatchStore';
import { useExpenseStore } from '@/stores/useExpenseStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useAuthStore } from '@/stores/useAuthStore';

const route = useRoute();
const batchStore = useBatchStore();
const expenseStore = useExpenseStore();
const settingsStore = useSettingsStore();
const authStore = useAuthStore();

const isPublicRoute = computed(() => Boolean(route.meta.public));

onMounted(async () => {
  settingsStore.applyVisualPreferences();
  authStore.hydrateSession();
  await Promise.all([batchStore.loadBatches(), expenseStore.loadExpenses()]);
});
</script>

<style scoped>
.public-shell {
  min-height: 100vh;
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-main {
  flex: 1;
  padding: 1.25rem 1rem calc(var(--bottom-nav-height) + 1.5rem);
}

.main-container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
}

@media (min-width: 900px) {
  .app-main {
    margin-left: var(--sidebar-width);
    padding: 2rem 2.25rem;
  }
}
</style>

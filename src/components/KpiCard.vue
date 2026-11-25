<template>
  <div class="app-card kpi-card">
    <div class="kpi-top">
      <span class="kpi-label">{{ label }}</span>
      <div class="kpi-icon" :style="{ backgroundColor: iconBg, color: iconColor }">
        <component :is="icon" :size="18" />
      </div>
    </div>
    <div class="kpi-value" :style="valueColor ? { color: valueColor } : undefined">
      {{ value }}
    </div>
    <div v-if="subtitle" class="kpi-subtitle">{{ subtitle }}</div>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue';

defineProps<{
  label: string;
  value: string;
  subtitle?: string;
  icon: Component;
  iconBg?: string;
  iconColor?: string;
  valueColor?: string;
}>();
</script>

<style scoped>
.kpi-card {
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.5rem;
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.kpi-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.kpi-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-value {
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  word-break: break-word;
}

.kpi-subtitle {
  font-size: 0.75rem;
  color: var(--text-muted);
}

@media (min-width: 768px) {
  .kpi-card {
    padding: 1.35rem;
  }

  .kpi-value {
    font-size: 1.55rem;
  }
}
</style>

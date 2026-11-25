<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop" @click.self="$emit('cancel')">
      <div class="app-card modal-box" role="dialog" aria-modal="true">
        <div class="modal-icon" :class="variant">
          <CheckCircle2 v-if="variant === 'success'" :size="24" />
          <AlertTriangle v-else :size="22" />
        </div>
        <h3 class="modal-title">{{ title }}</h3>
        <p class="modal-desc">{{ message }}</p>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" @click="$emit('cancel')">
            Cancelar
          </button>
          <button
            type="button"
            :class="variant === 'success' ? 'btn-success-solid' : 'btn-danger-solid'"
            @click="$emit('confirm')"
          >
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { AlertTriangle, CheckCircle2 } from 'lucide-vue-next';

withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    variant?: 'danger' | 'success';
  }>(),
  {
    confirmLabel: 'Confirmar',
    variant: 'danger'
  }
);

defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-box {
  width: 100%;
  max-width: 410px;
  padding: 1.5rem;
  text-align: center;
}

.modal-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}

.modal-icon.danger {
  background-color: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.modal-icon.success {
  background-color: rgba(16, 185, 129, 0.14);
  color: #10b981;
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.4rem;
}

.modal-desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}

.modal-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.btn-danger-solid,
.btn-success-solid {
  color: #ffffff;
  border: none;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  min-height: 44px;
}

.btn-danger-solid {
  background-color: #ef4444;
}

.btn-danger-solid:hover {
  background-color: #dc2626;
}

.btn-success-solid {
  background-color: #10b981;
}

.btn-success-solid:hover {
  background-color: #059669;
}
</style>

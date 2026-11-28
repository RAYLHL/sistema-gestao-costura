<template>
  <article class="app-card batch-card">
    <div class="batch-header">
      <div class="batch-title-group">
        <div class="batch-title-row">
          <h3 class="batch-name">{{ batch.name }}</h3>
          <span v-if="batch.reference" class="badge-reference" :title="`Referência: ${batch.reference}`">
            ref: {{ batch.reference }}
          </span>
          <span class="badge-category" :class="categoryClass">
            {{ batch.category }}
          </span>
          <span
            class="badge-status"
            :class="batch.status === 'COMPLETED' ? 'completed' : 'in-progress'"
          >
            <CheckCircle2 v-if="batch.status === 'COMPLETED'" :size="13" />
            <Clock v-else :size="13" />
            <span>{{ batch.status === 'COMPLETED' ? 'Concluído' : 'Em andamento' }}</span>
          </span>
        </div>

        <div class="batch-dates-list">
          <div class="batch-date">
            <Calendar :size="14" />
            <span>Início: {{ formatDateTimeBR(batch.startedAt || batch.receivedDate) }}</span>
          </div>
          <div v-if="batch.status === 'COMPLETED'" class="batch-date completed-text">
            <CheckCircle2 :size="14" />
            <span>
              Conclusão:
              {{ batch.completedAt ? formatDateTimeBR(batch.completedAt) : 'Concluído (registro anterior)' }}
            </span>
          </div>
        </div>
      </div>

      <button
        v-if="showDelete"
        type="button"
        class="delete-icon-btn"
        title="Excluir lote"
        aria-label="Excluir lote"
        @click="$emit('delete', batch)"
      >
        <Trash2 :size="17" />
      </button>
    </div>

    <div v-if="visibleSizes.length > 0" class="sizes-strip">
      <div v-for="size in visibleSizes" :key="size.tamanho" class="size-chip">
        <span class="size-tag">{{ size.tamanho }} - {{ formatNumber(size.quantidade) }}</span>
      </div>
    </div>
    <p v-else class="sizes-empty">Grade não informada neste lote.</p>

    <div class="batch-footer">
      <div class="metric-item">
        <span class="metric-label">Total de peças</span>
        <span class="metric-val">{{ formatNumber(batch.totalPieces) }} un.</span>
      </div>
      <div class="metric-item">
        <span class="metric-label">Valor por peça</span>
        <span class="metric-val">{{ formatCurrency(batch.unitPrice) }}</span>
      </div>
      <div class="metric-item highlight">
        <span class="metric-label">Valor total</span>
        <span class="metric-val total">{{ formatCurrency(batch.totalValue) }}</span>
      </div>
    </div>

    <!-- Ação de Conclusão de Lote -->
    <div v-if="showCompleteAction && batch.status === 'IN_PROGRESS'" class="batch-action-bar">
      <button type="button" class="btn-complete-batch" @click="$emit('complete', batch)">
        <CheckCircle2 :size="17" />
        <span>Concluir lote</span>
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Calendar, Trash2, CheckCircle2, Clock } from 'lucide-vue-next';
import type { Batch } from '@/types';
import { formatCurrency, formatDateTimeBR, formatNumber } from '@/utils/formatters';

const props = withDefaults(
  defineProps<{
    batch: Batch;
    showDelete?: boolean;
    showCompleteAction?: boolean;
  }>(),
  {
    showDelete: true,
    showCompleteAction: true
  }
);

defineEmits<{
  (e: 'delete', batch: Batch): void;
  (e: 'complete', batch: Batch): void;
}>();

const categoryClass = computed(() => {
  switch (props.batch.category) {
    case 'Masculino':
      return 'badge-masculino';
    case 'Feminino':
      return 'badge-feminino';
    default:
      return 'badge-unissex';
  }
});

const visibleSizes = computed(() =>
  (props.batch.sizes || []).filter((size) => Number(size.quantidade) > 0)
);
</script>

<style scoped>
.batch-card {
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.batch-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.batch-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.batch-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
}

.badge-reference {
  display: inline-flex;
  align-items: center;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  word-break: break-all;
}

.batch-dates-list {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-top: 0.35rem;
}

.batch-date {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.batch-date.completed-text {
  color: #059669;
  font-weight: 500;
}

html.dark-theme .batch-date.completed-text {
  color: #34d399;
}

.delete-icon-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--bg-surface-subtle);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.delete-icon-btn:hover {
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
  background-color: rgba(239, 68, 68, 0.08);
}

.sizes-strip {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.4rem;
}

.size-chip {
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 0.4rem 0.6rem;
  min-width: 0;
  text-align: left;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
}

.size-tag {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-primary);
  word-break: break-word;
}

.sizes-empty {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-style: italic;
}

.batch-footer {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border-color);
}

.metric-item {
  display: flex;
  flex-direction: column;
}

.metric-item.highlight {
  text-align: right;
}

.metric-label {
  font-size: 0.72rem;
  color: var(--text-secondary);
}

.metric-val {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
}

.metric-val.total {
  color: var(--accent-color);
  font-size: 1rem;
}

.batch-action-bar {
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border-color);
}

.btn-complete-batch {
  width: 100%;
  min-height: 40px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(16, 185, 129, 0.35);
  background-color: rgba(16, 185, 129, 0.12);
  color: #059669;
  font-weight: 700;
  font-size: 0.85rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

html.dark-theme .btn-complete-batch {
  color: #34d399;
}

.btn-complete-batch:hover {
  background-color: rgba(16, 185, 129, 0.22);
}
</style>

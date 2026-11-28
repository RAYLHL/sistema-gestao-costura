<template>
  <article class="app-card expense-card">
    <div class="exp-main">
      <div class="exp-top-row">
        <h3 class="exp-desc">{{ expense.description }}</h3>
        <span class="exp-cat-badge">{{ expense.category }}</span>
      </div>
      <div class="exp-date">
        <Calendar :size="13" />
        <span>{{ formatDateBR(expense.date) }}</span>
      </div>
    </div>

    <div class="exp-right">
      <strong class="exp-amount">- {{ formatCurrency(expense.amount) }}</strong>
      <button
        type="button"
        class="del-btn"
        title="Excluir despesa"
        aria-label="Excluir despesa"
        @click="$emit('delete', expense)"
      >
        <Trash2 :size="16" />
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { Calendar, Trash2 } from 'lucide-vue-next';
import type { Expense } from '@/types';
import { formatCurrency, formatDateBR } from '@/utils/formatters';

defineProps<{
  expense: Expense;
}>();

defineEmits<{
  (e: 'delete', expense: Expense): void;
}>();
</script>

<style scoped>
.expense-card {
  padding: 1rem 1.15rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
}

.exp-main {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.exp-top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.exp-desc {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
  word-break: break-word;
}

.exp-cat-badge {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}

.exp-date {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.exp-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

.exp-amount {
  font-size: 0.98rem;
  font-weight: 800;
  color: #ef4444;
}

.del-btn {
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
  transition: all 0.15s ease;
}

.del-btn:hover {
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
  background-color: rgba(239, 68, 68, 0.08);
}
</style>

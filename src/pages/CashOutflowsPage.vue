<template>
  <div class="outflows-page">
    <div class="page-header">
      <h1 class="page-title">Saídas de Caixa</h1>
      <p class="page-subtitle">Registre gastos da facção e acompanhe o total do mês</p>
    </div>

    <!-- Seção 1 — Resumo do mês -->
    <section class="summary-grid" aria-label="Resumo do mês">
      <KpiCard
        label="Total gasto no mês"
        :value="formatCurrency(expenseStore.currentMonthExpenses)"
        :subtitle="currentMonthLabel"
        :icon="ArrowDownCircle"
        icon-bg="rgba(239, 68, 68, 0.14)"
        icon-color="#ef4444"
        value-color="#ef4444"
      />
      <KpiCard
        label="Despesas no mês"
        :value="formatNumber(expenseStore.currentMonthExpensesCount)"
        :subtitle="`${formatNumber(expenseStore.currentMonthExpensesCount)} lançamento(s) no mês`"
        :icon="Receipt"
        icon-bg="rgba(124, 58, 237, 0.14)"
        icon-color="#7c3aed"
      />
    </section>

    <!-- Seção 2 — Registrar despesa -->
    <section aria-label="Registrar saída">
      <ExpenseForm />
    </section>

    <!-- Seção 3 — Histórico de despesas -->
    <section class="section-block" aria-label="Histórico de despesas">
      <div class="section-head">
        <h2>Histórico de despesas</h2>
        <p>Filtre por mês e ano e veja o total do período</p>
      </div>

      <div class="app-card filters-card">
        <div class="exp-filters-grid">
          <div>
            <label for="exp-filter-month" class="form-label">Mês</label>
            <select id="exp-filter-month" v-model.number="filters.month" class="form-control">
              <option :value="null">Todos os meses</option>
              <option v-for="m in 12" :key="m" :value="m">
                {{ getMonthFullName(m) }}
              </option>
            </select>
          </div>

          <div>
            <label for="exp-filter-year" class="form-label">Ano</label>
            <select id="exp-filter-year" v-model.number="filters.year" class="form-control">
              <option :value="null">Todos os anos</option>
              <option v-for="y in yearOptions" :key="y" :value="y">
                {{ y }}
              </option>
            </select>
          </div>

          <button
            v-if="filters.month !== null || filters.year !== null"
            type="button"
            class="clear-filters-btn"
            @click="clearFilters"
          >
            Ver todos os períodos
          </button>
        </div>
      </div>

      <div class="filtered-strip">
        <div class="app-card strip-box">
          <span>Despesas no período</span>
          <strong>{{ formatNumber(filteredExpenses.length) }}</strong>
        </div>
        <div class="app-card strip-box danger-border">
          <span>Total no período</span>
          <strong class="danger-val">{{ formatCurrency(filteredTotalAmount) }}</strong>
        </div>
      </div>

      <div v-if="filteredExpenses.length > 0" class="expenses-list">
        <ExpenseCard
          v-for="expense in filteredExpenses"
          :key="expense.id"
          :expense="expense"
          @delete="requestDeleteExpense"
        />
      </div>

      <div v-else class="app-card empty-expenses">
        <Receipt :size="34" class="empty-icon" />
        <h3>Nenhuma despesa encontrada</h3>
        <p>
          {{
            expenseStore.expenses.length === 0
              ? 'Use o formulário acima para registrar a primeira saída de caixa.'
              : 'Nenhuma despesa corresponde ao período selecionado.'
          }}
        </p>
      </div>
    </section>

    <ConfirmModal
      :open="Boolean(expenseToDelete)"
      title="Excluir despesa?"
      :message="`Deseja realmente excluir o gasto '${expenseToDelete?.description}' (${formatCurrency(expenseToDelete?.amount || 0)})?`"
      confirm-label="Sim, excluir"
      variant="danger"
      @cancel="expenseToDelete = null"
      @confirm="confirmDeleteExpense"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ArrowDownCircle, Receipt } from 'lucide-vue-next';
import { useExpenseStore } from '@/stores/useExpenseStore';
import type { Expense } from '@/types';
import { formatCurrency, formatNumber, getMonthFullName } from '@/utils/formatters';
import KpiCard from '@/components/KpiCard.vue';
import ExpenseForm from '@/components/ExpenseForm.vue';
import ExpenseCard from '@/components/ExpenseCard.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';

const expenseStore = useExpenseStore();

const now = new Date();

const filters = reactive<{ month: number | null; year: number | null }>({
  month: now.getMonth() + 1,
  year: now.getFullYear()
});

const expenseToDelete = ref<Expense | null>(null);

const currentMonthLabel = computed(() => {
  return `${getMonthFullName(now.getMonth() + 1)} de ${now.getFullYear()}`;
});

const yearOptions = computed(() => {
  const years = new Set<number>(expenseStore.availableYears);
  years.add(now.getFullYear());
  return Array.from(years).sort((a, b) => b - a);
});

function clearFilters() {
  filters.month = null;
  filters.year = null;
}

const filteredExpenses = computed(() => {
  return expenseStore.expenses.filter((exp) => {
    const [yearStr, monthStr] = exp.date.split('-');
    const expYear = Number(yearStr);
    const expMonth = Number(monthStr);

    if (filters.year !== null && expYear !== filters.year) return false;
    if (filters.month !== null && expMonth !== filters.month) return false;

    return true;
  });
});

const filteredTotalAmount = computed(() =>
  Number(filteredExpenses.value.reduce((sum, item) => sum + item.amount, 0).toFixed(2))
);

function requestDeleteExpense(expense: Expense) {
  expenseToDelete.value = expense;
}

async function confirmDeleteExpense() {
  if (!expenseToDelete.value) return;
  await expenseStore.deleteExpense(expenseToDelete.value.id);
  expenseToDelete.value = null;
}
</script>

<style scoped>
.outflows-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0.75rem;
}

.section-block {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-head h2 {
  font-size: 1.125rem;
  font-weight: 700;
}

.section-head p {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.filters-card {
  padding: 1.15rem;
}

.exp-filters-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.85rem;
  align-items: end;
}

.clear-filters-btn {
  align-self: center;
  background: none;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.6rem 1rem;
  min-height: 44px;
  cursor: pointer;
  white-space: nowrap;
}

.clear-filters-btn:hover {
  color: var(--text-primary);
  background-color: var(--bg-hover);
}

.filtered-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.strip-box {
  padding: 0.9rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.strip-box.danger-border {
  border-color: rgba(239, 68, 68, 0.35);
}

.strip-box span {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.strip-box strong {
  font-size: 1.08rem;
  font-weight: 800;
  word-break: break-word;
}

.strip-box strong.danger-val {
  color: #ef4444;
}

.expenses-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

.empty-expenses {
  padding: 2.25rem 1rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.empty-icon {
  color: var(--text-muted);
}

.empty-expenses h3 {
  font-size: 1rem;
  font-weight: 700;
}

.empty-expenses p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  max-width: 380px;
}

@media (min-width: 600px) {
  .exp-filters-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  }
}

@media (min-width: 900px) {
  .expenses-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

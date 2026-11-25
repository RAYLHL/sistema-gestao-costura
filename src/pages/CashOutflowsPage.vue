<template>
  <div class="outflows-page">
    <div class="page-header">
      <h1 class="page-title">Saídas de Caixa</h1>
      <p class="page-subtitle">
        Controle de despesas, compra de insumos de costura e análise mensal de gastos
      </p>
    </div>

    <!-- Indicadores Financeiros das Saídas -->
    <section class="exp-kpi-grid" aria-label="Indicadores de despesas">
      <KpiCard
        label="Despesas acumuladas"
        :value="formatCurrency(expenseStore.totalExpensesAccumulated)"
        subtitle="Total histórico registrado"
        :icon="ArrowDownCircle"
        icon-bg="rgba(239, 68, 68, 0.14)"
        icon-color="#ef4444"
        value-color="#ef4444"
      />
      <KpiCard
        label="Despesas mês atual"
        :value="formatCurrency(expenseStore.currentMonthExpenses)"
        :subtitle="currentMonthLabel"
        :icon="CalendarDays"
        icon-bg="rgba(245, 158, 11, 0.14)"
        icon-color="#d97706"
      />
      <KpiCard
        label="Registros de gastos"
        :value="formatNumber(expenseStore.totalExpensesCount)"
        subtitle="Lançamentos cadastrados"
        :icon="Receipt"
        icon-bg="rgba(124, 58, 237, 0.14)"
        icon-color="#7c3aed"
      />
      <KpiCard
        label="Média por gasto (mês)"
        :value="formatCurrency(expenseStore.currentMonthAverageExpense)"
        subtitle="Ticket médio no mês atual"
        :icon="Calculator"
        icon-bg="rgba(37, 99, 235, 0.14)"
        icon-color="#2563eb"
      />
    </section>

    <!-- Gráficos de Despesas -->
    <section aria-label="Gráficos de despesas">
      <ExpenseCharts />
    </section>

    <!-- Cadastro + Histórico Mensal Consolidado -->
    <div class="outflows-split">
      <ExpenseForm />

      <!-- Resumo Mensal Interativo -->
      <section class="app-card monthly-summary-card" aria-label="Resumo mensal de despesas">
        <div class="summary-card-head">
          <div>
            <h2>Histórico Mensal</h2>
            <p>Clique em um mês para filtrar os lançamentos abaixo</p>
          </div>
        </div>

        <div v-if="expenseStore.monthlySummaries.length > 0" class="monthly-list">
          <button
            v-for="item in expenseStore.monthlySummaries"
            :key="item.key"
            type="button"
            class="monthly-row-btn"
            :class="{
              active: filters.month === item.month && filters.year === item.year
            }"
            @click="selectMonthSummary(item.month, item.year)"
          >
            <div class="m-left">
              <strong>{{ item.label }}</strong>
              <span>
                {{ item.count }} {{ item.count === 1 ? 'despesa' : 'despesas' }} • Maior gasto:
                <b>{{ item.topCategory }}</b>
              </span>
            </div>
            <div class="m-right">
              <strong>{{ formatCurrency(item.totalAmount) }}</strong>
              <ChevronRight :size="16" />
            </div>
          </button>
        </div>

        <div v-else class="empty-mini">
          Nenhum fechamento mensal disponível ainda.
        </div>
      </section>
    </div>

    <!-- Extrato de Despesas com Filtros -->
    <section class="section-block" aria-label="Extrato de despesas">
      <div class="section-head">
        <h2>Extrato de Despesas</h2>
        <p>Filtre por período, categoria ou descrição</p>
      </div>

      <div class="app-card filters-card">
        <div class="exp-filters-grid">
          <div>
            <label for="exp-search" class="form-label">Pesquisar descrição</label>
            <div class="input-icon-wrap">
              <Search :size="16" class="field-icon" />
              <input
                id="exp-search"
                v-model="filters.search"
                type="search"
                class="form-control with-icon"
                placeholder="Ex: linhas, agulhas, tecido..."
              />
            </div>
          </div>

          <div>
            <label for="exp-filter-cat" class="form-label">Categoria</label>
            <select id="exp-filter-cat" v-model="filters.category" class="form-control">
              <option :value="null">Todas as categorias</option>
              <option v-for="cat in EXPENSE_CATEGORIES" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </div>

          <div>
            <label for="exp-filter-month" class="form-label">Mês</label>
            <select id="exp-filter-month" v-model="filters.month" class="form-control">
              <option :value="null">Todos os meses</option>
              <option v-for="m in 12" :key="m" :value="m">
                {{ getMonthFullName(m) }}
              </option>
            </select>
          </div>

          <div>
            <label for="exp-filter-year" class="form-label">Ano</label>
            <select id="exp-filter-year" v-model="filters.year" class="form-control">
              <option :value="null">Todos os anos</option>
              <option v-for="y in expenseStore.availableYears" :key="y" :value="y">
                {{ y }}
              </option>
            </select>
          </div>
        </div>

        <div v-if="hasActiveFilters" class="filters-footer">
          <button type="button" class="clear-filters-btn" @click="clearFilters">
            <X :size="14" />
            <span>Limpar filtros</span>
          </button>
        </div>
      </div>

      <!-- Totalizadores Filtrados -->
      <div class="filtered-strip">
        <div class="app-card strip-box">
          <span>Despesas encontradas</span>
          <strong>{{ formatNumber(filteredExpenses.length) }}</strong>
        </div>
        <div class="app-card strip-box danger-border">
          <span>Total gasto no filtro</span>
          <strong class="danger-val">{{ formatCurrency(filteredTotalAmount) }}</strong>
        </div>
      </div>

      <!-- Lista de Despesas -->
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
              ? 'Utilize o formulário acima para registrar a primeira saída de caixa.'
              : 'Nenhuma despesa corresponde aos filtros selecionados.'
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
import {
  ArrowDownCircle,
  CalendarDays,
  Receipt,
  Calculator,
  ChevronRight,
  Search,
  X
} from 'lucide-vue-next';
import { useExpenseStore } from '@/stores/useExpenseStore';
import { EXPENSE_CATEGORIES } from '@/domain/expenseDomain';
import type { Expense, ExpenseFilters } from '@/types';
import { formatCurrency, formatNumber, getMonthFullName } from '@/utils/formatters';
import KpiCard from '@/components/KpiCard.vue';
import ExpenseCharts from '@/components/ExpenseCharts.vue';
import ExpenseForm from '@/components/ExpenseForm.vue';
import ExpenseCard from '@/components/ExpenseCard.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';

const expenseStore = useExpenseStore();

const filters = reactive<ExpenseFilters>({
  month: null,
  year: null,
  category: null,
  search: ''
});

const expenseToDelete = ref<Expense | null>(null);

const currentMonthLabel = computed(() => {
  const now = new Date();
  return `${getMonthFullName(now.getMonth() + 1)} de ${now.getFullYear()}`;
});

const hasActiveFilters = computed(
  () =>
    filters.month !== null ||
    filters.year !== null ||
    filters.category !== null ||
    filters.search.trim() !== ''
);

function clearFilters() {
  filters.month = null;
  filters.year = null;
  filters.category = null;
  filters.search = '';
}

function selectMonthSummary(month: number, year: number) {
  if (filters.month === month && filters.year === year) {
    filters.month = null;
    filters.year = null;
  } else {
    filters.month = month;
    filters.year = year;
  }
}

const filteredExpenses = computed(() => {
  const query = filters.search.trim().toLowerCase();

  return expenseStore.expenses.filter((exp) => {
    const [yearStr, monthStr] = exp.date.split('-');
    const expYear = Number(yearStr);
    const expMonth = Number(monthStr);

    if (filters.year !== null && expYear !== filters.year) {
      return false;
    }

    if (filters.month !== null && expMonth !== filters.month) {
      return false;
    }

    if (filters.category !== null && exp.category !== filters.category) {
      return false;
    }

    if (query && !exp.description.toLowerCase().includes(query)) {
      return false;
    }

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

.exp-kpi-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.outflows-split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.15rem;
  align-items: start;
}

.monthly-summary-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.summary-card-head h2 {
  font-size: 1.05rem;
  font-weight: 700;
}

.summary-card-head p {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.monthly-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  max-height: 340px;
  overflow-y: auto;
}

.monthly-row-btn {
  width: 100%;
  text-align: left;
  padding: 0.8rem 0.9rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background-color: var(--bg-surface-subtle);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.monthly-row-btn:hover {
  background-color: var(--bg-hover);
}

.monthly-row-btn.active {
  border-color: var(--accent-color);
  background-color: rgba(var(--accent-rgb), 0.1);
}

.m-left {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.m-left strong {
  font-size: 0.9rem;
}

.m-left span {
  font-size: 0.76rem;
  color: var(--text-secondary);
}

.m-right {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: #ef4444;
  font-size: 0.92rem;
  flex-shrink: 0;
}

.empty-mini {
  padding: 2rem 1rem;
  text-align: center;
  font-size: 0.85rem;
  color: var(--text-muted);
  background-color: var(--bg-surface-subtle);
  border-radius: var(--radius-md);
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
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

.input-icon-wrap {
  position: relative;
}

.field-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.form-control.with-icon {
  padding-left: 2.35rem;
}

.filters-footer {
  margin-top: 0.75rem;
  display: flex;
  justify-content: flex-end;
}

.clear-filters-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.filtered-strip {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.strip-box {
  padding: 0.9rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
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
}

.strip-box strong.danger-val {
  color: #ef4444;
}

.expenses-list {
  display: grid;
  grid-template-columns: 1fr;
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

.empty-expenses p {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

@media (min-width: 900px) {
  .exp-kpi-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
  }

  .outflows-split {
    grid-template-columns: 1fr 1fr;
  }

  .exp-filters-grid {
    grid-template-columns: 1.8fr 1fr 1fr 1fr;
  }

  .expenses-list {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

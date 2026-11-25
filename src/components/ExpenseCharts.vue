<template>
  <div class="exp-charts-grid">
    <!-- Gráfico 1 — Gastos por mês -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <h3 class="chart-title">Gastos por mês</h3>
        <p class="chart-subtitle">Evolução mensal das despesas registradas (R$)</p>
      </div>
      <div class="chart-box">
        <Bar v-if="hasExpenses" :data="monthlyBarData" :options="barOptions" />
        <div v-else class="empty-chart">Registre despesas para visualizar a evolução mensal.</div>
      </div>
    </div>

    <!-- Gráfico 2 — Gastos por categoria -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <h3 class="chart-title">Gastos por categoria</h3>
        <p class="chart-subtitle">Participação de cada tipo de material ou custo</p>
      </div>
      <div class="chart-box">
        <Doughnut v-if="hasExpenses" :data="categoryDoughnutData" :options="doughnutOptions" />
        <div v-else class="empty-chart">Nenhuma despesa categorizada até o momento.</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Bar, Doughnut } from 'vue-chartjs';
import type { ChartOptions } from 'chart.js';
import { useExpenseStore } from '@/stores/useExpenseStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { EXPENSE_CATEGORIES } from '@/domain/expenseDomain';
import { formatCurrency } from '@/utils/formatters';

const expenseStore = useExpenseStore();
const settingsStore = useSettingsStore();

const hasExpenses = computed(() => expenseStore.expenses.length > 0);

const textColor = computed(() => (settingsStore.theme === 'dark' ? '#a1a1aa' : '#52525b'));
const gridColor = computed(() =>
  settingsStore.theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
);

const monthlyBarData = computed(() => ({
  labels: expenseStore.monthlySeries.labels,
  datasets: [
    {
      label: 'Despesas (R$)',
      data: expenseStore.monthlySeries.amounts,
      backgroundColor: '#ef4444',
      borderRadius: 6,
      maxBarThickness: 40
    }
  ]
}));

const barOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${formatCurrency(Number(ctx.parsed.y || 0))}`
      }
    }
  },
  scales: {
    x: {
      ticks: { color: textColor.value },
      grid: { display: false }
    },
    y: {
      beginAtZero: true,
      ticks: {
        color: textColor.value,
        callback: (val) => `R$ ${val}`
      },
      grid: { color: gridColor.value }
    }
  }
}));

const categoryDoughnutData = computed(() => ({
  labels: EXPENSE_CATEGORIES,
  datasets: [
    {
      data: EXPENSE_CATEGORIES.map((cat) => expenseStore.categoryDistribution[cat]),
      backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#64748b'],
      borderWidth: 0,
      hoverOffset: 6
    }
  ]
}));

const doughnutOptions = computed<ChartOptions<'doughnut'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '64%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: textColor.value,
        padding: 14,
        usePointStyle: true
      }
    },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ${formatCurrency(Number(ctx.parsed || 0))}`
      }
    }
  }
}));
</script>

<style scoped>
.exp-charts-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.chart-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
}

.chart-header {
  margin-bottom: 1rem;
}

.chart-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
}

.chart-subtitle {
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.chart-box {
  position: relative;
  height: 235px;
  width: 100%;
}

.empty-chart {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 0.85rem;
  color: var(--text-muted);
  background-color: var(--bg-surface-subtle);
  border-radius: var(--radius-md);
  padding: 1rem;
}

@media (min-width: 900px) {
  .exp-charts-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }
}
</style>

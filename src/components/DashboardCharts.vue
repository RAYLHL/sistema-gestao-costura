<template>
  <div class="charts-grid">
    <!-- 1. Faturamento diário (Linha) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Faturamento diário</h3>
          <p class="chart-subtitle">Faturamento registrado por dia — {{ monthLabel }}</p>
        </div>
      </div>
      <div class="chart-container">
        <Line v-if="hasMonthData" :data="revenueLineData" :options="lineOptions" />
        <div v-else class="empty-chart">
          Nenhum lote registrado em {{ monthLabel }}.
        </div>
      </div>
    </div>

    <!-- 2. Lotes por dia (Barras) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Lotes registrados no mês</h3>
          <p class="chart-subtitle">Quantidade de lotes por dia — {{ monthLabel }}</p>
        </div>
      </div>
      <div class="chart-container">
        <Bar v-if="hasMonthData" :data="batchesBarData" :options="batchCountOptions" />
        <div v-else class="empty-chart">
          Nenhum lote registrado em {{ monthLabel }}.
        </div>
      </div>
    </div>

    <!-- 3. Produção por categoria (Rosca) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Produção por categoria</h3>
          <p class="chart-subtitle">Peças por categoria no mês atual</p>
        </div>
      </div>
      <div class="chart-container doughnut-wrapper">
        <Doughnut v-if="hasCategoryData" :data="categoryDoughnutData" :options="doughnutOptions" />
        <div v-else class="empty-chart">
          Sem peças cadastradas por categoria em {{ monthLabel }}.
        </div>
      </div>
    </div>

    <!-- 4. Produção por tamanho (Barras) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Produção por tamanho</h3>
          <p class="chart-subtitle">Peças por tamanho no mês atual</p>
        </div>
      </div>
      <div class="chart-container">
        <Bar v-if="hasSizeData" :data="sizeBarData" :options="sizeBarOptions" />
        <div v-else class="empty-chart">
          Sem grade de tamanhos registrada em {{ monthLabel }}.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Filler,
  type ChartOptions,
  type TooltipItem
} from 'chart.js';
import { Line, Bar, Doughnut } from 'vue-chartjs';
import { useBatchStore } from '@/stores/useBatchStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { formatCurrency, formatCurrencyCompact, formatNumber } from '@/utils/formatters';

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Filler
);

const batchStore = useBatchStore();
const settingsStore = useSettingsStore();

const monthLabel = computed(() => batchStore.currentMonthLabel);
const dayLabels = computed(() => batchStore.currentMonthDayLabels);

const hasMonthData = computed(() => batchStore.currentMonthBatches.length > 0);

const categoryTotals = computed(() => batchStore.currentMonthCategoryDistribution);
const hasCategoryData = computed(
  () =>
    categoryTotals.value.Masculino +
      categoryTotals.value.Feminino +
      categoryTotals.value.Unissex >
    0
);

const sizeData = computed(() => batchStore.currentMonthSizeDistribution);
const hasSizeData = computed(() => sizeData.value.labels.length > 0);

const textColor = computed(() => (settingsStore.theme === 'dark' ? '#a1a1aa' : '#52525b'));
const gridColor = computed(() =>
  settingsStore.theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
);

const accentHex = computed(() => {
  if (settingsStore.theme === 'dark' && settingsStore.accentColor.toLowerCase() === '#18181b') {
    return '#f4f4f5';
  }
  return settingsStore.accentColor;
});

const accentSoft = computed(() => `${accentHex.value}26`);

const revenueLineData = computed(() => ({
  labels: dayLabels.value,
  datasets: [
    {
      label: 'Faturamento (R$)',
      data: batchStore.dailyRevenueSeries,
      borderColor: accentHex.value,
      backgroundColor: accentSoft.value,
      borderWidth: 2.5,
      pointBackgroundColor: accentHex.value,
      pointRadius: 2.5,
      pointHoverRadius: 5,
      tension: 0.3,
      fill: true
    }
  ]
}));

const dailyChartScales = computed(() => ({
  x: {
    ticks: {
      color: textColor.value,
      font: { size: 11 },
      maxRotation: 0,
      autoSkip: true,
      maxTicksLimit: 10
    },
    grid: { display: false }
  },
  y: {
    beginAtZero: true,
    ticks: {
      color: textColor.value,
      font: { size: 11 },
      callback: (value: string | number) => formatCurrencyCompact(Number(value))
    },
    grid: { color: gridColor.value }
  }
}));

const lineOptions = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      title: (items: TooltipItem<'line'>[]) => (items.length ? `Dia ${items[0].label}` : ''),
      callbacks: {
        label: (ctx) => ` ${formatCurrency(Number(ctx.parsed.y || 0))}`
      }
    }
  },
  scales: dailyChartScales.value
}));

const batchesBarData = computed(() => ({
  labels: dayLabels.value,
  datasets: [
    {
      label: 'Lotes registrados',
      data: batchStore.dailyBatchCountSeries,
      backgroundColor: '#3b82f6',
      borderRadius: 4,
      maxBarThickness: 22
    }
  ]
}));

const countScales = computed(() => ({
  x: {
    ticks: {
      color: textColor.value,
      font: { size: 11 },
      maxRotation: 0,
      autoSkip: true,
      maxTicksLimit: 10
    },
    grid: { display: false }
  },
  y: {
    beginAtZero: true,
    ticks: {
      color: textColor.value,
      font: { size: 11 },
      precision: 0
    },
    grid: { color: gridColor.value }
  }
}));

const batchCountOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      title: (items: TooltipItem<'bar'>[]) => (items.length ? `Dia ${items[0].label}` : ''),
      callbacks: {
        label: (ctx) => ` ${formatNumber(Number(ctx.parsed.y || 0))} lote(s)`
      }
    }
  },
  scales: countScales.value
}));

const sizeBarOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${formatNumber(Number(ctx.parsed.y || 0))} peças`
      }
    }
  },
  scales: countScales.value
}));

const categoryDoughnutData = computed(() => ({
  labels: ['Masculino', 'Feminino', 'Unissex'],
  datasets: [
    {
      data: [
        categoryTotals.value.Masculino,
        categoryTotals.value.Feminino,
        categoryTotals.value.Unissex
      ],
      backgroundColor: ['#2563eb', '#e11d48', '#8b5cf6'],
      borderWidth: 0,
      hoverOffset: 6
    }
  ]
}));

const doughnutOptions = computed<ChartOptions<'doughnut'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: textColor.value,
        font: { size: 11 },
        padding: 12,
        usePointStyle: true,
        boxWidth: 8
      }
    },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ${formatNumber(Number(ctx.parsed || 0))} peças`
      }
    }
  }
}));

const sizeBarData = computed(() => ({
  labels: sizeData.value.labels,
  datasets: [
    {
      label: 'Peças',
      data: sizeData.value.values,
      backgroundColor: '#8b5cf6',
      borderRadius: 6,
      maxBarThickness: 42
    }
  ]
}));
</script>

<style scoped>
.charts-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

.chart-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  min-width: 0;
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

.chart-container {
  position: relative;
  height: 250px;
  width: 100%;
  min-width: 0;
}

.doughnut-wrapper .chart-container,
.chart-container.doughnut-wrapper {
  height: 285px;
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
  .charts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .chart-container {
    height: 265px;
  }

  .doughnut-wrapper .chart-container,
  .chart-container.doughnut-wrapper {
    height: 300px;
  }
}
</style>

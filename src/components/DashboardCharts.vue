<template>
  <div class="charts-grid">
    <!-- 1. Faturamento Mensal (Linha) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Faturamento mensal</h3>
          <p class="chart-subtitle">Evolução do faturamento registrado por mês (R$)</p>
        </div>
      </div>
      <div class="chart-container">
        <Line v-if="hasBatches" :data="revenueLineData" :options="lineOptions" />
        <div v-else class="empty-chart">Cadastre lotes para visualizar o faturamento mensal.</div>
      </div>
    </div>

    <!-- 2. Lotes por Mês (Barras) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Lotes por mês</h3>
          <p class="chart-subtitle">Quantidade de lotes recebidos mensalmente</p>
        </div>
      </div>
      <div class="chart-container">
        <Bar v-if="hasBatches" :data="batchesBarData" :options="barCountOptions" />
        <div v-else class="empty-chart">Nenhum lote registrado até o momento.</div>
      </div>
    </div>

    <!-- 3. Distribuição por Categoria (Rosca) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Distribuição por categoria</h3>
          <p class="chart-subtitle">Total de peças por segmento de roupa</p>
        </div>
      </div>
      <div class="chart-container doughnut-wrapper">
        <Doughnut v-if="hasBatches" :data="categoryDoughnutData" :options="doughnutOptions" />
        <div v-else class="empty-chart">Sem peças cadastradas por categoria.</div>
      </div>
    </div>

    <!-- 4. Distribuição por Tamanho (Barras) -->
    <div class="app-card chart-card">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Distribuição por tamanho</h3>
          <p class="chart-subtitle">Volume total de peças de PP a EXG</p>
        </div>
      </div>
      <div class="chart-container">
        <Bar v-if="hasBatches" :data="sizeBarData" :options="barCountOptions" />
        <div v-else class="empty-chart">Sem distribuição de grade registrada.</div>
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
  type ChartOptions
} from 'chart.js';
import { Line, Bar, Doughnut } from 'vue-chartjs';
import { useBatchStore } from '@/stores/useBatchStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { CLOTHING_SIZES } from '@/domain/batchDomain';
import { formatCurrency } from '@/utils/formatters';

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

const hasBatches = computed(() => batchStore.batches.length > 0);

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

const revenueLineData = computed(() => ({
  labels: batchStore.monthlySeries.labels,
  datasets: [
    {
      label: 'Faturamento (R$)',
      data: batchStore.monthlySeries.revenues,
      borderColor: accentHex.value,
      backgroundColor: 'rgba(16, 185, 129, 0.14)',
      borderWidth: 3,
      pointBackgroundColor: accentHex.value,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.32,
      fill: true
    }
  ]
}));

const lineOptions = computed<ChartOptions<'line'>>(() => ({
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

const batchesBarData = computed(() => ({
  labels: batchStore.monthlySeries.labels,
  datasets: [
    {
      label: 'Lotes registrados',
      data: batchStore.monthlySeries.counts,
      backgroundColor: '#3b82f6',
      borderRadius: 6,
      maxBarThickness: 38
    }
  ]
}));

const barCountOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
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
        precision: 0
      },
      grid: { color: gridColor.value }
    }
  }
}));

const categoryDoughnutData = computed(() => ({
  labels: ['Masculino', 'Feminino', 'Unissex'],
  datasets: [
    {
      data: [
        batchStore.categoryDistribution.Masculino,
        batchStore.categoryDistribution.Feminino,
        batchStore.categoryDistribution.Unissex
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
  cutout: '66%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: textColor.value,
        padding: 16,
        usePointStyle: true
      }
    }
  }
}));

const sizeBarData = computed(() => ({
  labels: CLOTHING_SIZES,
  datasets: [
    {
      label: 'Peças',
      data: CLOTHING_SIZES.map((s) => batchStore.sizeDistribution[s]),
      backgroundColor: ['#06b6d4', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#f97316', '#ef4444'],
      borderRadius: 6,
      maxBarThickness: 36
    }
  ]
}));
</script>

<style scoped>
.charts-grid {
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

.chart-container {
  position: relative;
  height: 240px;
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
  .charts-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }

  .chart-container {
    height: 265px;
  }
}
</style>

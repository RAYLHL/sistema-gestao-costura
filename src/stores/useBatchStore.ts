import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Batch, BatchInput } from '@/types';
import { completeBatchEntity, createBatchEntity } from '@/domain/batchDomain';
import {
  buildCategoryDistribution,
  buildDailyBatchCounts,
  buildDailyRevenue,
  buildSizeDistribution,
  getBatchesOfMonth,
  getDayLabels,
  getMonthContext
} from '@/domain/dashboardDomain';
import { batchRepository } from '@/services/storageService';

export const useBatchStore = defineStore('batches', () => {
  const batches = ref<Batch[]>([]);
  const isLoaded = ref(false);

  async function loadBatches() {
    const data = await batchRepository.getAll();
    batches.value = sortBatchesByDateDesc(data);
    isLoaded.value = true;
  }

  function sortBatchesByDateDesc(list: Batch[]): Batch[] {
    return [...list].sort((a, b) => {
      const dateDiff = b.receivedDate.localeCompare(a.receivedDate);
      if (dateDiff !== 0) return dateDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  async function addBatch(input: BatchInput): Promise<Batch> {
    const newBatch = createBatchEntity(input);
    await batchRepository.add(newBatch);
    batches.value = sortBatchesByDateDesc([newBatch, ...batches.value]);
    return newBatch;
  }

  async function completeBatch(id: string): Promise<Batch | null> {
    const target = batches.value.find((item) => item.id === id);
    if (!target || target.status === 'COMPLETED') {
      return null;
    }

    const completed = completeBatchEntity(target);
    await batchRepository.update(completed);
    batches.value = batches.value.map((item) => (item.id === id ? completed : item));
    return completed;
  }

  async function deleteBatch(id: string): Promise<void> {
    await batchRepository.remove(id);
    batches.value = batches.value.filter((item) => item.id !== id);
  }

  async function clearAllBatches(): Promise<void> {
    await batchRepository.clear();
    batches.value = [];
  }

  const currentMonth = computed(() => getMonthContext());

  // Indicadores acumulados
  const totalRevenue = computed(() =>
    batches.value.reduce((sum, item) => sum + item.totalValue, 0)
  );

  const totalBatchesCount = computed(() => batches.value.length);

  const inProgressBatchesCount = computed(
    () => batches.value.filter((b) => b.status === 'IN_PROGRESS').length
  );

  const completedBatchesCount = computed(
    () => batches.value.filter((b) => b.status === 'COMPLETED').length
  );

  const totalPiecesCount = computed(() =>
    batches.value.reduce((sum, item) => sum + item.totalPieces, 0)
  );

  // Indicadores do mês atual
  const currentMonthBatches = computed(() =>
    getBatchesOfMonth(batches.value, currentMonth.value)
  );

  const currentMonthRevenue = computed(() =>
    currentMonthBatches.value.reduce((sum, item) => sum + item.totalValue, 0)
  );

  const currentMonthBatchCount = computed(() => currentMonthBatches.value.length);

  const currentMonthPieces = computed(() =>
    currentMonthBatches.value.reduce((sum, item) => sum + item.totalPieces, 0)
  );

  const currentMonthLabel = computed(() => currentMonth.value.label);
  const currentMonthDayLabels = computed(() => getDayLabels(currentMonth.value.days));

  const dailyRevenueSeries = computed(() =>
    buildDailyRevenue(currentMonthBatches.value, currentMonth.value)
  );

  const dailyBatchCountSeries = computed(() =>
    buildDailyBatchCounts(currentMonthBatches.value, currentMonth.value)
  );

  const currentMonthCategoryDistribution = computed(() =>
    buildCategoryDistribution(currentMonthBatches.value)
  );

  const currentMonthSizeDistribution = computed(() =>
    buildSizeDistribution(currentMonthBatches.value)
  );

  // Últimos 5 lotes cadastrados
  const recentBatches = computed(() => batches.value.slice(0, 5));

  // Anos disponíveis para filtro
  const availableYears = computed(() => {
    const years = new Set<number>();
    batches.value.forEach((b) => {
      const y = Number(b.receivedDate.split('-')[0]);
      if (!Number.isNaN(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => b - a);
  });

  return {
    batches,
    isLoaded,
    loadBatches,
    addBatch,
    completeBatch,
    deleteBatch,
    clearAllBatches,
    totalRevenue,
    totalBatchesCount,
    inProgressBatchesCount,
    completedBatchesCount,
    totalPiecesCount,
    currentMonthBatches,
    currentMonthRevenue,
    currentMonthBatchCount,
    currentMonthPieces,
    currentMonthLabel,
    currentMonthDayLabels,
    dailyRevenueSeries,
    dailyBatchCountSeries,
    currentMonthCategoryDistribution,
    currentMonthSizeDistribution,
    recentBatches,
    availableYears
  };
});

import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Batch, BatchInput, ClothingCategory, ClothingSize } from '@/types';
import { CLOTHING_SIZES, completeBatchEntity, createBatchEntity } from '@/domain/batchDomain';
import { batchRepository } from '@/services/storageService';
import { getMonthShortLabel } from '@/utils/formatters';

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

  // Indicadores Gerais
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

  const currentMonthRevenue = computed(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
    const prefix = `${currentYear}-${currentMonth}`;

    return batches.value
      .filter((item) => item.receivedDate.startsWith(prefix))
      .reduce((sum, item) => sum + item.totalValue, 0);
  });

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

  // Dados agregados por mês
  const monthlySeries = computed(() => {
    const map = new Map<string, { label: string; revenue: number; count: number }>();

    const sortedAsc = [...batches.value].sort((a, b) =>
      a.receivedDate.localeCompare(b.receivedDate)
    );

    sortedAsc.forEach((batch) => {
      const [yearStr, monthStr] = batch.receivedDate.split('-');
      if (!yearStr || !monthStr) return;
      const key = `${yearStr}-${monthStr}`;
      const monthIdx = Number(monthStr) - 1;
      const label = `${getMonthShortLabel(monthIdx)}/${yearStr.slice(2)}`;

      const existing = map.get(key) || { label, revenue: 0, count: 0 };
      existing.revenue = Number((existing.revenue + batch.totalValue).toFixed(2));
      existing.count += 1;
      map.set(key, existing);
    });

    const entries = Array.from(map.values());
    return {
      labels: entries.map((e) => e.label),
      revenues: entries.map((e) => e.revenue),
      counts: entries.map((e) => e.count)
    };
  });

  // Distribuição de peças por categoria
  const categoryDistribution = computed(() => {
    const totals: Record<ClothingCategory, number> = {
      Masculino: 0,
      Feminino: 0,
      Unissex: 0
    };

    batches.value.forEach((batch) => {
      totals[batch.category] = (totals[batch.category] || 0) + batch.totalPieces;
    });

    return totals;
  });

  // Distribuição total de peças por tamanho
  const sizeDistribution = computed(() => {
    const totals: Record<ClothingSize, number> = {
      PP: 0,
      P: 0,
      M: 0,
      G: 0,
      GG: 0,
      XG: 0,
      EXG: 0
    };

    batches.value.forEach((batch) => {
      CLOTHING_SIZES.forEach((size) => {
        totals[size] += batch.sizes[size] || 0;
      });
    });

    return totals;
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
    currentMonthRevenue,
    recentBatches,
    availableYears,
    monthlySeries,
    categoryDistribution,
    sizeDistribution
  };
});

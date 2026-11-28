import type { Batch, ClothingCategory } from '@/types';
import { getMonthFullName } from '@/utils/formatters';

export interface MonthContext {
  year: number;
  month: number; // 1-12
  prefix: string; // YYYY-MM
  days: number;
  label: string;
}

export function getMonthContext(reference: Date = new Date()): MonthContext {
  const year = reference.getFullYear();
  const month = reference.getMonth() + 1;
  return {
    year,
    month,
    prefix: `${year}-${String(month).padStart(2, '0')}`,
    days: new Date(year, month, 0).getDate(),
    label: `${getMonthFullName(month)} de ${year}`
  };
}

export function getBatchesOfMonth(batches: readonly Batch[], context: MonthContext): Batch[] {
  return batches.filter((batch) => batch.receivedDate.startsWith(context.prefix));
}

export function getDayLabels(days: number): string[] {
  return Array.from({ length: days }, (_, index) => String(index + 1));
}

/** Faturamento registrado por dia do mês (índice 0 = dia 1). */
export function buildDailyRevenue(batches: readonly Batch[], context: MonthContext): number[] {
  const values = new Array<number>(context.days).fill(0);

  batches.forEach((batch) => {
    if (!batch.receivedDate.startsWith(context.prefix)) return;
    const day = Number(batch.receivedDate.slice(8, 10));
    if (day >= 1 && day <= context.days) {
      values[day - 1] = Number((values[day - 1] + batch.totalValue).toFixed(2));
    }
  });

  return values;
}

/** Quantidade de lotes registrada por dia do mês. */
export function buildDailyBatchCounts(batches: readonly Batch[], context: MonthContext): number[] {
  const values = new Array<number>(context.days).fill(0);

  batches.forEach((batch) => {
    if (!batch.receivedDate.startsWith(context.prefix)) return;
    const day = Number(batch.receivedDate.slice(8, 10));
    if (day >= 1 && day <= context.days) {
      values[day - 1] += 1;
    }
  });

  return values;
}

export function buildCategoryDistribution(
  batches: readonly Batch[]
): Record<ClothingCategory, number> {
  const totals: Record<ClothingCategory, number> = {
    Masculino: 0,
    Feminino: 0,
    Unissex: 0
  };

  batches.forEach((batch) => {
    totals[batch.category] = (totals[batch.category] || 0) + batch.totalPieces;
  });

  return totals;
}

const NUMERIC_SIZE = /^\d+([.,]\d+)?$/;

/** Numéricos primeiro (ordem crescente), depois alfabéticos (ordem natural). */
export function compareSizeLabels(a: string, b: string): number {
  const aNumeric = NUMERIC_SIZE.test(a.trim());
  const bNumeric = NUMERIC_SIZE.test(b.trim());

  if (aNumeric && bNumeric) {
    return Number(a.replace(',', '.')) - Number(b.replace(',', '.'));
  }
  if (aNumeric) return -1;
  if (bNumeric) return 1;

  return a.localeCompare(b, 'pt-BR', { numeric: true, sensitivity: 'base' });
}

export function buildSizeDistribution(batches: readonly Batch[]): {
  labels: string[];
  values: number[];
} {
  const totals = new Map<string, { label: string; quantidade: number }>();

  batches.forEach((batch) => {
    batch.sizes.forEach((size) => {
      const quantidade = Math.floor(Number(size.quantidade));
      if (!size.tamanho || !Number.isFinite(quantidade) || quantidade <= 0) return;

      const key = size.tamanho.toLowerCase();
      const current = totals.get(key);
      if (current) {
        current.quantidade += quantidade;
      } else {
        totals.set(key, { label: size.tamanho, quantidade });
      }
    });
  });

  const entries = Array.from(totals.values()).sort((a, b) =>
    compareSizeLabels(a.label, b.label)
  );

  return {
    labels: entries.map((entry) => entry.label),
    values: entries.map((entry) => entry.quantidade)
  };
}

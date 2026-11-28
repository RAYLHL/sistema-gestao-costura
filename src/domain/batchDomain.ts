import type {
  Batch,
  BatchInput,
  BatchSize,
  ClothingCategory,
  ValidationResult
} from '@/types';
import { isValidISODate } from '@/utils/formatters';

/**
 * Tamanhos legados (versões anteriores salvavam um objeto com estas chaves).
 * Usado apenas na migração — a grade atual é 100% dinâmica.
 */
export const LEGACY_CLOTHING_SIZES = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'EXG'] as const;

export const CLOTHING_CATEGORIES: ClothingCategory[] = ['Masculino', 'Feminino', 'Unissex'];

export function normalizeSizeLabel(value: unknown): string {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
}

/**
 * Converte qualquer formato de grade (array novo ou objeto legado) em BatchSize[].
 * Ignora tamanhos vazios, quantidades inválidas e mescla duplicidades.
 */
export function normalizeSizes(value: unknown): BatchSize[] {
  const result: BatchSize[] = [];

  const pushSize = (rawLabel: unknown, rawQuantity: unknown) => {
    const tamanho = normalizeSizeLabel(rawLabel);
    const quantidade = Math.floor(Number(rawQuantity));
    if (!tamanho || !Number.isFinite(quantidade) || quantidade <= 0) return;

    const existing = result.find(
      (item) => item.tamanho.toLowerCase() === tamanho.toLowerCase()
    );

    if (existing) {
      existing.quantidade += quantidade;
    } else {
      result.push({ tamanho, quantidade });
    }
  };

  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const entry = item as Partial<BatchSize>;
      pushSize(entry.tamanho, entry.quantidade);
    });
    return result;
  }

  if (value && typeof value === 'object') {
    const legacy = value as Record<string, unknown>;
    for (const size of LEGACY_CLOTHING_SIZES) {
      pushSize(size, legacy[size]);
    }
  }

  return result;
}

export function calculateTotalPieces(sizes: readonly BatchSize[]): number {
  return sizes.reduce((sum, size) => {
    const qty = Math.floor(Number(size.quantidade));
    return Number.isFinite(qty) && qty > 0 ? sum + qty : sum;
  }, 0);
}

export function calculateTotalValue(totalPieces: number, unitPrice: number): number {
  const safePieces = Math.max(0, totalPieces);
  const safePrice = Math.max(0, Number(unitPrice) || 0);
  return Number((safePieces * safePrice).toFixed(2));
}

export function validateBatchInput(input: BatchInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || !input.name.trim()) {
    errors.name = 'A identificação do lote é obrigatória.';
  }

  if (!input.receivedDate) {
    errors.receivedDate = 'A data de recebimento é obrigatória.';
  } else if (!isValidISODate(input.receivedDate)) {
    errors.receivedDate = 'Informe uma data válida no formato DD/MM/AAAA.';
  }

  if (!CLOTHING_CATEGORIES.includes(input.category)) {
    errors.category = 'Selecione uma categoria válida.';
  }

  if (input.unitPrice === null || input.unitPrice === undefined || Number.isNaN(Number(input.unitPrice))) {
    errors.unitPrice = 'Informe o valor pago por peça.';
  } else if (Number(input.unitPrice) < 0) {
    errors.unitPrice = 'O valor por peça não pode ser negativo.';
  } else if (Number(input.unitPrice) === 0) {
    errors.unitPrice = 'O valor por peça deve ser maior que zero.';
  }

  const sizes = Array.isArray(input.sizes) ? input.sizes : [];
  const seen = new Set<string>();
  let sizesError = '';

  for (const size of sizes) {
    const label = normalizeSizeLabel(size.tamanho);
    const quantity = Number(size.quantidade);

    if (!label) {
      sizesError = 'Preencha a identificação de todos os tamanhos.';
      break;
    }

    if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isInteger(quantity)) {
      sizesError = 'As quantidades devem ser números inteiros maiores que zero.';
      break;
    }

    const key = label.toLowerCase();
    if (seen.has(key)) {
      sizesError = `O tamanho "${label}" está duplicado. Edite a quantidade existente.`;
      break;
    }
    seen.add(key);
  }

  if (!sizesError && calculateTotalPieces(sizes) <= 0) {
    sizesError = 'Cadastre pelo menos um tamanho com quantidade de peças.';
  }

  if (sizesError) {
    errors.sizes = sizesError;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function createBatchEntity(input: BatchInput): Batch {
  const normalizedSizes = normalizeSizes(input.sizes);
  const totalPieces = calculateTotalPieces(normalizedSizes);
  const unitPrice = Number(Number(input.unitPrice).toFixed(2));
  const totalValue = calculateTotalValue(totalPieces, unitPrice);
  const nowISO = new Date().toISOString();

  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `lote-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    reference: input.reference ?? '',
    receivedDate: input.receivedDate,
    startedAt: nowISO,
    completedAt: null,
    status: 'IN_PROGRESS',
    category: input.category,
    unitPrice,
    sizes: normalizedSizes,
    totalPieces,
    totalValue,
    createdAt: nowISO
  };
}

export function completeBatchEntity(batch: Batch): Batch {
  if (batch.status === 'COMPLETED') {
    return batch;
  }

  return {
    ...batch,
    status: 'COMPLETED',
    completedAt: new Date().toISOString()
  };
}

/**
 * Migra registros legados (grade fixa PP..EXG, sem status/startedAt/completedAt)
 * preservando todos os dados e sem inventar datas fictícias.
 */
export function normalizeLegacyBatch(raw: Partial<Batch> & Record<string, unknown>): Batch {
  const sizes = normalizeSizes(raw.sizes);

  const fallbackPieces =
    typeof raw.totalPieces === 'number' && raw.totalPieces > 0
      ? Math.floor(raw.totalPieces)
      : 0;

  const totalPieces = calculateTotalPieces(sizes) || fallbackPieces;
  const unitPrice = Number(Number(raw.unitPrice || 0).toFixed(2));
  const totalValue =
    typeof raw.totalValue === 'number'
      ? Number(raw.totalValue.toFixed(2))
      : calculateTotalValue(totalPieces, unitPrice);

  const receivedDate = typeof raw.receivedDate === 'string' && raw.receivedDate ? raw.receivedDate : '';
  const createdAt = typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString();

  // Compatibilidade: lotes antigos sem campo status são considerados concluídos sem data fictícia
  const status =
    raw.status === 'IN_PROGRESS' || raw.status === 'COMPLETED' ? raw.status : 'COMPLETED';

  const startedAt =
    typeof raw.startedAt === 'string' && raw.startedAt
      ? raw.startedAt
      : receivedDate || createdAt;

  const completedAt =
    typeof raw.completedAt === 'string' && raw.completedAt ? raw.completedAt : null;

  return {
    id: String(raw.id || `lote-migrado-${Math.random().toString(36).slice(2, 9)}`),
    name: String(raw.name || 'Lote sem identificação'),
    reference: typeof raw.reference === 'string' ? raw.reference : '',
    receivedDate,
    startedAt,
    completedAt,
    status,
    category:
      raw.category === 'Masculino' || raw.category === 'Feminino' || raw.category === 'Unissex'
        ? raw.category
        : 'Unissex',
    unitPrice,
    sizes,
    totalPieces,
    totalValue,
    createdAt
  };
}

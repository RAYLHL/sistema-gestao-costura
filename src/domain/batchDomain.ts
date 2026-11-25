import type {
  Batch,
  BatchInput,
  ClothingCategory,
  ClothingSize,
  SizeQuantities,
  ValidationResult
} from '@/types';

export const CLOTHING_SIZES: ClothingSize[] = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'EXG'];

export const CLOTHING_CATEGORIES: ClothingCategory[] = ['Masculino', 'Feminino', 'Unissex'];

export function createEmptySizes(): SizeQuantities {
  return {
    PP: 0,
    P: 0,
    M: 0,
    G: 0,
    GG: 0,
    XG: 0,
    EXG: 0
  };
}

export function calculateTotalPieces(sizes: SizeQuantities): number {
  return CLOTHING_SIZES.reduce((acc, size) => {
    const qty = Number(sizes[size]) || 0;
    return acc + Math.max(0, Math.floor(qty));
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

  let hasNegativeSize = false;
  for (const size of CLOTHING_SIZES) {
    const val = Number(input.sizes[size]);
    if (val < 0 || Number.isNaN(val)) {
      hasNegativeSize = true;
      break;
    }
  }

  if (hasNegativeSize) {
    errors.sizes = 'As quantidades por tamanho não podem ser negativas.';
  } else {
    const totalPieces = calculateTotalPieces(input.sizes);
    if (totalPieces <= 0) {
      errors.sizes = 'Informe pelo menos 1 peça em algum dos tamanhos.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function createBatchEntity(input: BatchInput): Batch {
  const normalizedSizes = createEmptySizes();
  for (const size of CLOTHING_SIZES) {
    normalizedSizes[size] = Math.max(0, Math.floor(Number(input.sizes[size]) || 0));
  }

  const totalPieces = calculateTotalPieces(normalizedSizes);
  const unitPrice = Number(Number(input.unitPrice).toFixed(2));
  const totalValue = calculateTotalValue(totalPieces, unitPrice);
  const nowISO = new Date().toISOString();

  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `lote-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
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
 * Migra registros legados armazenados antes da introdução de status, startedAt e completedAt.
 * Preserva todos os dados originais e não inventa datas de conclusão fictícias.
 */
export function normalizeLegacyBatch(raw: Partial<Batch> & Record<string, unknown>): Batch {
  const normalizedSizes = createEmptySizes();
  const rawSizes = (raw.sizes || {}) as Partial<SizeQuantities>;
  for (const size of CLOTHING_SIZES) {
    normalizedSizes[size] = Math.max(0, Math.floor(Number(rawSizes[size]) || 0));
  }

  const totalPieces =
    typeof raw.totalPieces === 'number' && raw.totalPieces > 0
      ? raw.totalPieces
      : calculateTotalPieces(normalizedSizes);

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
    receivedDate,
    startedAt,
    completedAt,
    status,
    category:
      raw.category === 'Masculino' || raw.category === 'Feminino' || raw.category === 'Unissex'
        ? raw.category
        : 'Unissex',
    unitPrice,
    sizes: normalizedSizes,
    totalPieces,
    totalValue,
    createdAt
  };
}

import type { Expense, ExpenseCategory, ExpenseInput, ValidationResult } from '@/types';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Tecidos',
  'Linhas',
  'Aviamentos',
  'Manutenção',
  'Outros'
];

export function validateExpenseInput(input: ExpenseInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.description || !input.description.trim()) {
    errors.description = 'A descrição do gasto é obrigatória.';
  }

  if (input.amount === null || input.amount === undefined || Number.isNaN(Number(input.amount))) {
    errors.amount = 'Informe o valor da despesa.';
  } else if (Number(input.amount) <= 0) {
    errors.amount = 'O valor da despesa deve ser maior que zero.';
  }

  if (!input.date) {
    errors.date = 'A data do gasto é obrigatória.';
  }

  if (input.category && !EXPENSE_CATEGORIES.includes(input.category)) {
    errors.category = 'Selecione uma categoria válida.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function createExpenseEntity(input: ExpenseInput): Expense {
  return {
    id: crypto.randomUUID
      ? crypto.randomUUID()
      : `desp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    description: input.description.trim(),
    amount: Number(Number(input.amount).toFixed(2)),
    date: input.date,
    category: input.category || 'Outros',
    createdAt: new Date().toISOString()
  };
}

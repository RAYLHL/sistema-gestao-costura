import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Expense, ExpenseCategory, ExpenseInput } from '@/types';
import { EXPENSE_CATEGORIES, createExpenseEntity } from '@/domain/expenseDomain';
import { expenseRepository } from '@/services/storageService';
import { getMonthFullName, getMonthShortLabel } from '@/utils/formatters';

export interface MonthlyExpenseSummary {
  key: string; // YYYY-MM
  year: number;
  month: number;
  label: string;
  count: number;
  totalAmount: number;
  topCategory: string;
}

export const useExpenseStore = defineStore('expenses', () => {
  const expenses = ref<Expense[]>([]);
  const isLoaded = ref(false);

  function sortExpensesDesc(list: Expense[]): Expense[] {
    return [...list].sort((a, b) => {
      const diff = b.date.localeCompare(a.date);
      if (diff !== 0) return diff;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  async function loadExpenses() {
    const data = await expenseRepository.getAll();
    expenses.value = sortExpensesDesc(data);
    isLoaded.value = true;
  }

  async function addExpense(input: ExpenseInput): Promise<Expense> {
    const created = createExpenseEntity(input);
    await expenseRepository.add(created);
    expenses.value = sortExpensesDesc([created, ...expenses.value]);
    return created;
  }

  async function deleteExpense(id: string): Promise<void> {
    await expenseRepository.remove(id);
    expenses.value = expenses.value.filter((item) => item.id !== id);
  }

  async function clearAllExpenses(): Promise<void> {
    await expenseRepository.clear();
    expenses.value = [];
  }

  const totalExpensesAccumulated = computed(() =>
    Number(expenses.value.reduce((sum, item) => sum + item.amount, 0).toFixed(2))
  );

  const totalExpensesCount = computed(() => expenses.value.length);

  const currentMonthExpensesList = computed(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return expenses.value.filter((item) => item.date.startsWith(prefix));
  });

  const currentMonthExpenses = computed(() =>
    Number(currentMonthExpensesList.value.reduce((sum, item) => sum + item.amount, 0).toFixed(2))
  );

  const currentMonthAverageExpense = computed(() => {
    const count = currentMonthExpensesList.value.length;
    if (count === 0) return 0;
    return Number((currentMonthExpenses.value / count).toFixed(2));
  });

  const availableYears = computed(() => {
    const years = new Set<number>();
    expenses.value.forEach((e) => {
      const y = Number(e.date.split('-')[0]);
      if (!Number.isNaN(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => b - a);
  });

  const monthlySeries = computed(() => {
    const map = new Map<string, { label: string; amount: number; count: number }>();

    const sortedAsc = [...expenses.value].sort((a, b) => a.date.localeCompare(b.date));

    sortedAsc.forEach((exp) => {
      const [yearStr, monthStr] = exp.date.split('-');
      if (!yearStr || !monthStr) return;
      const key = `${yearStr}-${monthStr}`;
      const monthIdx = Number(monthStr) - 1;
      const label = `${getMonthShortLabel(monthIdx)}/${yearStr.slice(2)}`;

      const existing = map.get(key) || { label, amount: 0, count: 0 };
      existing.amount = Number((existing.amount + exp.amount).toFixed(2));
      existing.count += 1;
      map.set(key, existing);
    });

    const entries = Array.from(map.values());
    return {
      labels: entries.map((e) => e.label),
      amounts: entries.map((e) => e.amount),
      counts: entries.map((e) => e.count)
    };
  });

  const categoryDistribution = computed(() => {
    const totals: Record<ExpenseCategory, number> = {
      Tecidos: 0,
      Linhas: 0,
      Aviamentos: 0,
      Manutenção: 0,
      Outros: 0
    };

    expenses.value.forEach((exp) => {
      const cat = EXPENSE_CATEGORIES.includes(exp.category) ? exp.category : 'Outros';
      totals[cat] = Number((totals[cat] + exp.amount).toFixed(2));
    });

    return totals;
  });

  const monthlySummaries = computed<MonthlyExpenseSummary[]>(() => {
    const grouped = new Map<
      string,
      {
        year: number;
        month: number;
        count: number;
        totalAmount: number;
        byCategory: Record<string, number>;
      }
    >();

    expenses.value.forEach((exp) => {
      const [yearStr, monthStr] = exp.date.split('-');
      const year = Number(yearStr);
      const month = Number(monthStr);
      if (!year || !month) return;

      const key = `${yearStr}-${monthStr}`;
      const current = grouped.get(key) || {
        year,
        month,
        count: 0,
        totalAmount: 0,
        byCategory: {}
      };

      current.count += 1;
      current.totalAmount = Number((current.totalAmount + exp.amount).toFixed(2));
      current.byCategory[exp.category] = (current.byCategory[exp.category] || 0) + exp.amount;
      grouped.set(key, current);
    });

    return Array.from(grouped.entries())
      .sort(([keyA], [keyB]) => keyB.localeCompare(keyA))
      .map(([key, data]) => {
        let topCategory = '-';
        let maxVal = -1;
        for (const [cat, val] of Object.entries(data.byCategory)) {
          if (val > maxVal) {
            maxVal = val;
            topCategory = cat;
          }
        }

        return {
          key,
          year: data.year,
          month: data.month,
          label: `${getMonthFullName(data.month)} de ${data.year}`,
          count: data.count,
          totalAmount: data.totalAmount,
          topCategory
        };
      });
  });

  return {
    expenses,
    isLoaded,
    loadExpenses,
    addExpense,
    deleteExpense,
    clearAllExpenses,
    totalExpensesAccumulated,
    totalExpensesCount,
    currentMonthExpenses,
    currentMonthAverageExpense,
    availableYears,
    monthlySeries,
    categoryDistribution,
    monthlySummaries
  };
});

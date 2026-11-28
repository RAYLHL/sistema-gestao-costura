import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Expense, ExpenseInput } from '@/types';
import { createExpenseEntity } from '@/domain/expenseDomain';
import { expenseRepository } from '@/services/storageService';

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

  const currentMonthExpensesList = computed(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return expenses.value.filter((item) => item.date.startsWith(prefix));
  });

  const currentMonthExpenses = computed(() =>
    Number(currentMonthExpensesList.value.reduce((sum, item) => sum + item.amount, 0).toFixed(2))
  );

  const currentMonthExpensesCount = computed(() => currentMonthExpensesList.value.length);

  const availableYears = computed(() => {
    const years = new Set<number>();
    expenses.value.forEach((e) => {
      const y = Number(e.date.split('-')[0]);
      if (!Number.isNaN(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => b - a);
  });

  return {
    expenses,
    isLoaded,
    loadExpenses,
    addExpense,
    deleteExpense,
    clearAllExpenses,
    currentMonthExpenses,
    currentMonthExpensesCount,
    availableYears
  };
});

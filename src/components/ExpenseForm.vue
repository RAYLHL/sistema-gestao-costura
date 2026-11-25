<template>
  <form class="app-card expense-form-card" @submit.prevent="handleSubmit" novalidate>
    <div class="form-head">
      <PlusCircle :size="20" class="accent-icon" />
      <h2>Registrar nova despesa</h2>
    </div>

    <div v-if="feedback" class="mini-banner" :class="feedbackType" role="alert">
      <CheckCircle2 v-if="feedbackType === 'success'" :size="17" />
      <AlertCircle v-else :size="17" />
      <span>{{ feedback }}</span>
    </div>

    <div class="expense-fields-grid">
      <div class="full-col">
        <label for="exp-desc" class="form-label">Descrição do gasto *</label>
        <input
          id="exp-desc"
          v-model="form.description"
          type="text"
          class="form-control"
          :class="{ 'has-error': errors.description }"
          placeholder="Ex: 10 cones de linha overlock branca, agulhas, zíperes..."
        />
        <span v-if="errors.description" class="error-text">{{ errors.description }}</span>
      </div>

      <div>
        <label for="exp-amount" class="form-label">Valor da despesa (R$) *</label>
        <input
          id="exp-amount"
          v-model.number="form.amount"
          type="number"
          step="0.01"
          min="0"
          inputmode="decimal"
          class="form-control"
          :class="{ 'has-error': errors.amount }"
          placeholder="0,00"
        />
        <span v-if="errors.amount" class="error-text">{{ errors.amount }}</span>
      </div>

      <div>
        <label for="exp-date" class="form-label">Data do gasto *</label>
        <input
          id="exp-date"
          v-model="form.date"
          type="date"
          class="form-control"
          :class="{ 'has-error': errors.date }"
        />
        <span v-if="errors.date" class="error-text">{{ errors.date }}</span>
      </div>

      <div class="full-col">
        <label for="exp-cat" class="form-label">Categoria</label>
        <select id="exp-cat" v-model="form.category" class="form-control">
          <option v-for="cat in EXPENSE_CATEGORIES" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>
    </div>

    <button type="submit" class="btn-accent submit-exp-btn" :disabled="submitting">
      <Save :size="18" />
      <span>{{ submitting ? 'Registrando...' : 'Salvar Despesa' }}</span>
    </button>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { PlusCircle, Save, CheckCircle2, AlertCircle } from 'lucide-vue-next';
import { EXPENSE_CATEGORIES, validateExpenseInput } from '@/domain/expenseDomain';
import type { ExpenseInput } from '@/types';
import { useExpenseStore } from '@/stores/useExpenseStore';
import { formatCurrency, getTodayISO } from '@/utils/formatters';

const expenseStore = useExpenseStore();

const form = reactive<ExpenseInput>({
  description: '',
  amount: 0,
  date: getTodayISO(),
  category: 'Linhas'
});

const errors = ref<Record<string, string>>({});
const feedback = ref('');
const feedbackType = ref<'success' | 'error'>('success');
const submitting = ref(false);

async function handleSubmit() {
  feedback.value = '';
  const validation = validateExpenseInput(form);
  errors.value = validation.errors;

  if (!validation.valid) {
    feedbackType.value = 'error';
    feedback.value = 'Preencha corretamente os campos obrigatórios.';
    return;
  }

  try {
    submitting.value = true;
    const saved = await expenseStore.addExpense(form);
    feedbackType.value = 'success';
    feedback.value = `Despesa "${saved.description}" (${formatCurrency(saved.amount)}) registrada.`;
    form.description = '';
    form.amount = 0;
    form.date = getTodayISO();
    form.category = 'Linhas';
    errors.value = {};
  } catch {
    feedbackType.value = 'error';
    feedback.value = 'Erro ao salvar despesa.';
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.expense-form-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-head {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.form-head h2 {
  font-size: 1.05rem;
  font-weight: 700;
}

.accent-icon {
  color: var(--accent-color);
}

.mini-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.9rem;
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
  font-weight: 600;
}

.mini-banner.success {
  background-color: rgba(16, 185, 129, 0.14);
  color: #059669;
}

html.dark-theme .mini-banner.success {
  color: #34d399;
}

.mini-banner.error {
  background-color: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.expense-fields-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

.submit-exp-btn {
  width: 100%;
}

@media (min-width: 600px) {
  .expense-fields-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .full-col {
    grid-column: span 2;
  }
}
</style>

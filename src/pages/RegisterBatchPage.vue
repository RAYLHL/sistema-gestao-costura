<template>
  <div class="register-page">
    <div class="page-header">
      <h1 class="page-title">Registrar Lote</h1>
      <p class="page-subtitle">Cadastre a entrada de peças, a grade de tamanhos e o valor unitário</p>
    </div>

    <div v-if="feedbackMessage" class="feedback-banner" :class="feedbackType" role="alert">
      <CheckCircle2 v-if="feedbackType === 'success'" :size="20" />
      <AlertCircle v-else :size="20" />
      <span>{{ feedbackMessage }}</span>
    </div>

    <div class="register-layout">
      <form class="app-card form-card" @submit.prevent="handleSubmit" novalidate>
        <div class="form-section">
          <h2 class="form-section-title">1. Informações gerais</h2>

          <div class="fields-grid">
            <div class="field-group full-span">
              <label for="batch-name" class="form-label">Nome ou identificação do lote *</label>
              <input
                id="batch-name"
                v-model="form.name"
                type="text"
                class="form-control"
                :class="{ 'has-error': errors.name }"
                placeholder="Ex: Lote #104 - Camisetas Básicas Malharia Sul"
              />
              <span v-if="errors.name" class="error-text">{{ errors.name }}</span>
            </div>

            <div class="field-group">
              <label for="batch-reference" class="form-label">Referência / código</label>
              <input
                id="batch-reference"
                v-model="form.reference"
                type="text"
                class="form-control"
                placeholder="Ex: REF-104, ABC/123, #01…"
                autocomplete="off"
              />
              <span class="field-hint">Código livre — aceita qualquer caractere (opcional).</span>
            </div>

            <div class="field-group">
              <label for="batch-date" class="form-label">Data de recebimento *</label>
              <AppDateField
                id="batch-date"
                v-model="form.receivedDate"
                :error="errors.receivedDate"
              />
              <span v-if="errors.receivedDate" class="error-text">{{ errors.receivedDate }}</span>
            </div>

            <div class="field-group">
              <label for="batch-category" class="form-label">Categoria da roupa *</label>
              <select
                id="batch-category"
                v-model="form.category"
                class="form-control"
                :class="{ 'has-error': errors.category }"
              >
                <option v-for="cat in CLOTHING_CATEGORIES" :key="cat" :value="cat">
                  {{ cat }}
                </option>
              </select>
              <span v-if="errors.category" class="error-text">{{ errors.category }}</span>
            </div>

            <div class="field-group full-span">
              <label for="batch-price" class="form-label">Valor recebido por peça (R$) *</label>
              <input
                id="batch-price"
                v-model.number="form.unitPrice"
                type="number"
                step="0.01"
                min="0"
                inputmode="decimal"
                class="form-control"
                :class="{ 'has-error': errors.unitPrice }"
                placeholder="0,00"
              />
              <span v-if="errors.unitPrice" class="error-text">{{ errors.unitPrice }}</span>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="form-section">
          <div class="size-header">
            <h2 class="form-section-title">2. Quantidade por tamanho</h2>
            <button
              type="button"
              class="clear-sizes-btn"
              :disabled="form.sizes.length === 0"
              @click="resetSizes"
            >
              Zerar grade
            </button>
          </div>

          <SizeGridEditor v-model="form.sizes" :error="errors.sizes" />
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-accent submit-btn" :disabled="isSubmitting">
            <Save :size="18" />
            <span>{{ isSubmitting ? 'Salvando...' : 'Salvar Lote' }}</span>
          </button>
        </div>
      </form>

      <aside class="app-card summary-card" aria-label="Resumo automático do lote">
        <div class="summary-header">
          <Calculator :size="20" class="accent-icon" />
          <h3>Resumo do Lote</h3>
        </div>

        <div class="summary-rows">
          <div class="summary-row">
            <span>Identificação</span>
            <strong>{{ form.name.trim() || 'Não informado' }}</strong>
          </div>
          <div class="summary-row">
            <span>Referência</span>
            <strong>{{ form.reference.trim() || '-' }}</strong>
          </div>
          <div class="summary-row">
            <span>Status inicial</span>
            <span class="badge-status in-progress">Em andamento</span>
          </div>
          <div class="summary-row">
            <span>Categoria</span>
            <strong>{{ form.category }}</strong>
          </div>
          <div class="summary-row">
            <span>Data</span>
            <strong>{{ formatDateBR(form.receivedDate) }}</strong>
          </div>
          <div class="summary-row">
            <span>Tamanhos</span>
            <strong>{{ form.sizes.length }} cadastrado(s)</strong>
          </div>
        </div>

        <div class="divider"></div>

        <div class="summary-totals">
          <div class="total-box">
            <span class="total-label">Total de peças</span>
            <span class="total-number">{{ formatNumber(totalPieces) }} <small>un.</small></span>
          </div>

          <div class="total-box">
            <span class="total-label">Valor unitário</span>
            <span class="total-number">{{ formatCurrency(safeUnitPrice) }}</span>
          </div>

          <div class="total-box grand-total">
            <span class="total-label">Valor total do lote</span>
            <span class="total-number accent">{{ formatCurrency(totalValue) }}</span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { Save, Calculator, CheckCircle2, AlertCircle } from 'lucide-vue-next';
import {
  CLOTHING_CATEGORIES,
  calculateTotalPieces,
  calculateTotalValue,
  validateBatchInput
} from '@/domain/batchDomain';
import type { BatchInput } from '@/types';
import { useBatchStore } from '@/stores/useBatchStore';
import { formatCurrency, formatDateBR, formatNumber, getTodayISO } from '@/utils/formatters';
import AppDateField from '@/components/AppDateField.vue';
import SizeGridEditor from '@/components/SizeGridEditor.vue';

const batchStore = useBatchStore();

const form = reactive<BatchInput>({
  name: '',
  reference: '',
  receivedDate: getTodayISO(),
  category: 'Unissex',
  unitPrice: 0,
  sizes: []
});

const errors = ref<Record<string, string>>({});
const feedbackMessage = ref('');
const feedbackType = ref<'success' | 'error'>('success');
const isSubmitting = ref(false);

const totalPieces = computed(() => calculateTotalPieces(form.sizes));
const safeUnitPrice = computed(() => Math.max(0, Number(form.unitPrice) || 0));
const totalValue = computed(() => calculateTotalValue(totalPieces.value, safeUnitPrice.value));

function resetSizes() {
  form.sizes = [];
}

function resetForm() {
  form.name = '';
  form.reference = '';
  form.receivedDate = getTodayISO();
  form.category = 'Unissex';
  form.unitPrice = 0;
  form.sizes = [];
  errors.value = {};
}

async function handleSubmit() {
  feedbackMessage.value = '';
  const validation = validateBatchInput(form);
  errors.value = validation.errors;

  if (!validation.valid) {
    feedbackType.value = 'error';
    feedbackMessage.value = 'Verifique os campos destacados antes de salvar o lote.';
    return;
  }

  try {
    isSubmitting.value = true;
    const saved = await batchStore.addBatch(form);
    feedbackType.value = 'success';
    feedbackMessage.value = `Lote "${saved.name}" iniciado com sucesso (${saved.totalPieces} peças • ${formatCurrency(saved.totalValue)}).`;
    resetForm();
  } catch {
    feedbackType.value = 'error';
    feedbackMessage.value = 'Ocorreu um erro ao salvar o lote.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<style scoped>
.register-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.feedback-banner {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.9rem 1rem;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 600;
}

.feedback-banner.success {
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #059669;
}

html.dark-theme .feedback-banner.success {
  color: #34d399;
}

.feedback-banner.error {
  background-color: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #ef4444;
}

.register-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.form-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.form-section-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.9rem;
}

.fields-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

.field-hint {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 0.3rem;
  display: block;
}

.divider {
  height: 1px;
  background-color: var(--border-color);
  width: 100%;
}

.size-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
}

.size-header .form-section-title {
  margin-bottom: 0;
}

.clear-sizes-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  min-height: 32px;
}

.clear-sizes-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

.submit-btn {
  width: 100%;
}

.summary-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.summary-header h3 {
  font-size: 1.05rem;
  font-weight: 700;
}

.accent-icon {
  color: var(--accent-color);
}

.summary-rows {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.summary-row span {
  color: var(--text-secondary);
}

.summary-row strong {
  color: var(--text-primary);
  text-align: right;
  word-break: break-word;
}

.summary-totals {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.total-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.75rem 0.9rem;
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
}

.total-box.grand-total {
  border-color: rgba(var(--accent-rgb), 0.45);
  background-color: rgba(var(--accent-rgb), 0.08);
}

.total-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.total-number {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
  text-align: right;
}

.total-number.accent {
  font-size: 1.3rem;
  color: var(--accent-color);
}

@media (min-width: 600px) {
  .fields-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .full-span {
    grid-column: span 2;
  }

  .submit-btn {
    width: auto;
    min-width: 180px;
  }
}

@media (min-width: 960px) {
  .register-layout {
    grid-template-columns: 1.45fr 1fr;
  }

  .summary-card {
    position: sticky;
    top: 1.5rem;
  }
}
</style>

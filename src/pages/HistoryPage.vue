<template>
  <div class="history-page">
    <div class="history-top-bar">
      <div class="page-header" style="margin-bottom: 0">
        <h1 class="page-title">Histórico de Lotes</h1>
        <p class="page-subtitle">Extrato financeiro, acompanhamento de status e exportação mensal</p>
      </div>

      <button
        type="button"
        class="btn-accent"
        :disabled="filteredBatches.length === 0 || isExportingPng"
        @click="handleExportPng"
      >
        <ImageDown :size="18" />
        <span>{{ isExportingPng ? 'Gerando PNG...' : 'Exportar extrato PNG' }}</span>
      </button>
    </div>

    <div v-if="exportNotice" class="export-toast" role="status">
      <CheckCircle2 :size="18" />
      <span>{{ exportNotice }}</span>
    </div>

    <!-- Barra de Filtros -->
    <section class="app-card filters-card" aria-label="Filtros de busca">
      <div class="filters-grid">
        <div class="search-box">
          <label for="search-batch" class="form-label">Pesquisar lote</label>
          <div class="input-icon-wrap">
            <Search :size="16" class="field-icon" />
            <input
              id="search-batch"
              v-model="filters.search"
              type="search"
              class="form-control with-icon"
              placeholder="Nome ou número do lote..."
            />
          </div>
        </div>

        <div>
          <label for="filter-status" class="form-label">Status</label>
          <select id="filter-status" v-model="filters.status" class="form-control">
            <option value="ALL">Todos os status</option>
            <option value="IN_PROGRESS">Em andamento</option>
            <option value="COMPLETED">Concluídos</option>
          </select>
        </div>

        <div>
          <label for="filter-month" class="form-label">Mês</label>
          <select id="filter-month" v-model="filters.month" class="form-control">
            <option :value="null">Todos os meses</option>
            <option v-for="m in 12" :key="m" :value="m">
              {{ getMonthFullName(m) }}
            </option>
          </select>
        </div>

        <div>
          <label for="filter-year" class="form-label">Ano</label>
          <select id="filter-year" v-model="filters.year" class="form-control">
            <option :value="null">Todos os anos</option>
            <option v-for="y in batchStore.availableYears" :key="y" :value="y">
              {{ y }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="hasActiveFilters" class="filters-footer">
        <button type="button" class="clear-filters-btn" @click="clearFilters">
          <X :size="14" />
          <span>Limpar filtros</span>
        </button>
      </div>
    </section>

    <!-- Resumo do Extrato Filtrado -->
    <section class="summary-strip" aria-label="Resumo dos lotes filtrados">
      <div class="app-card strip-item">
        <span class="strip-label">Lotes encontrados</span>
        <strong class="strip-value">{{ formatNumber(filteredBatches.length) }}</strong>
      </div>
      <div class="app-card strip-item">
        <span class="strip-label">Total de peças</span>
        <strong class="strip-value">{{ formatNumber(filteredTotalPieces) }} un.</strong>
      </div>
      <div class="app-card strip-item accent-border">
        <span class="strip-label">Valor total filtrado</span>
        <strong class="strip-value accent">{{ formatCurrency(filteredTotalRevenue) }}</strong>
      </div>
    </section>

    <!-- Lista de Cards (Extrato) -->
    <section v-if="filteredBatches.length > 0" class="batches-list" aria-label="Lista de lotes">
      <BatchCard
        v-for="batch in filteredBatches"
        :key="batch.id"
        :batch="batch"
        :show-delete="true"
        :show-complete-action="true"
        @delete="requestDelete"
        @complete="requestComplete"
      />
    </section>

    <div v-else class="app-card empty-history">
      <FileSearch :size="36" class="empty-icon" />
      <h3>Nenhum lote encontrado</h3>
      <p>
        {{
          batchStore.batches.length === 0
            ? 'Você ainda não possui lotes cadastrados no sistema.'
            : 'Nenhum lote corresponde aos filtros aplicados.'
        }}
      </p>
      <RouterLink v-if="batchStore.batches.length === 0" to="/registrar" class="btn-accent">
        Registrar novo lote
      </RouterLink>
    </div>

    <!-- Componente dedicado para renderização do Extrato Mensal em PNG -->
    <MonthlyStatement
      ref="statementRef"
      :batches="filteredBatches"
      :period-label="selectedPeriodLabel"
      :file-slug="selectedPeriodSlug"
    />

    <!-- Modal de Confirmação de Conclusão -->
    <ConfirmModal
      :open="Boolean(batchToComplete)"
      title="Concluir lote?"
      :message="`Confirmar a conclusão do lote '${batchToComplete?.name}'? A data e hora atual serão registradas.`"
      confirm-label="Sim, concluir"
      variant="success"
      @cancel="batchToComplete = null"
      @confirm="confirmComplete"
    />

    <!-- Modal de Confirmação de Exclusão -->
    <ConfirmModal
      :open="Boolean(batchToDelete)"
      title="Excluir lote?"
      :message="`Deseja realmente excluir o lote '${batchToDelete?.name}'? Essa ação não poderá ser desfeita.`"
      confirm-label="Sim, excluir"
      variant="danger"
      @cancel="batchToDelete = null"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { Search, X, FileSearch, ImageDown, CheckCircle2 } from 'lucide-vue-next';
import { useBatchStore } from '@/stores/useBatchStore';
import type { Batch, HistoryFilters } from '@/types';
import { formatCurrency, formatNumber, getMonthFullName } from '@/utils/formatters';
import BatchCard from '@/components/BatchCard.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import MonthlyStatement from '@/components/MonthlyStatement.vue';

const batchStore = useBatchStore();

const filters = reactive<HistoryFilters>({
  month: null,
  year: null,
  status: 'ALL',
  search: ''
});

const batchToDelete = ref<Batch | null>(null);
const batchToComplete = ref<Batch | null>(null);
const statementRef = ref<InstanceType<typeof MonthlyStatement> | null>(null);
const isExportingPng = ref(false);
const exportNotice = ref('');

const hasActiveFilters = computed(
  () =>
    filters.month !== null ||
    filters.year !== null ||
    filters.status !== 'ALL' ||
    filters.search.trim() !== ''
);

function clearFilters() {
  filters.month = null;
  filters.year = null;
  filters.status = 'ALL';
  filters.search = '';
}

const filteredBatches = computed(() => {
  const query = filters.search.trim().toLowerCase();

  return batchStore.batches.filter((batch) => {
    const [yearStr, monthStr] = batch.receivedDate.split('-');
    const batchYear = Number(yearStr);
    const batchMonth = Number(monthStr);

    if (filters.status !== 'ALL' && batch.status !== filters.status) {
      return false;
    }

    if (filters.year !== null && batchYear !== filters.year) {
      return false;
    }

    if (filters.month !== null && batchMonth !== filters.month) {
      return false;
    }

    if (query && !batch.name.toLowerCase().includes(query)) {
      return false;
    }

    return true;
  });
});

const filteredTotalPieces = computed(() =>
  filteredBatches.value.reduce((acc, b) => acc + b.totalPieces, 0)
);

const filteredTotalRevenue = computed(() =>
  filteredBatches.value.reduce((acc, b) => acc + b.totalValue, 0)
);

const selectedPeriodLabel = computed(() => {
  if (filters.month && filters.year) {
    return `${getMonthFullName(filters.month)} de ${filters.year}`;
  }
  if (filters.month) {
    return `${getMonthFullName(filters.month)} (Todos os anos)`;
  }
  if (filters.year) {
    return `Ano de ${filters.year}`;
  }
  return 'Todos os períodos registrados';
});

const selectedPeriodSlug = computed(() => {
  const m = filters.month ? String(filters.month).padStart(2, '0') : 'todos-meses';
  const y = filters.year ? String(filters.year) : 'todos-anos';
  return `${y}-${m}`;
});

async function handleExportPng() {
  if (!statementRef.value || filteredBatches.value.length === 0) return;
  try {
    isExportingPng.value = true;
    await statementRef.value.downloadPng();
    exportNotice.value = `Extrato (${selectedPeriodLabel.value}) exportado em PNG com sucesso.`;
    setTimeout(() => {
      exportNotice.value = '';
    }, 3500);
  } finally {
    isExportingPng.value = false;
  }
}

function requestComplete(batch: Batch) {
  batchToComplete.value = batch;
}

async function confirmComplete() {
  if (!batchToComplete.value) return;
  await batchStore.completeBatch(batchToComplete.value.id);
  batchToComplete.value = null;
}

function requestDelete(batch: Batch) {
  batchToDelete.value = batch;
}

async function confirmDelete() {
  if (!batchToDelete.value) return;
  await batchStore.deleteBatch(batchToDelete.value.id);
  batchToDelete.value = null;
}
</script>

<style scoped>
.history-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.history-top-bar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.export-toast {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #059669;
  font-size: 0.86rem;
  font-weight: 600;
}

html.dark-theme .export-toast {
  color: #34d399;
}

.filters-card {
  padding: 1.15rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

.input-icon-wrap {
  position: relative;
}

.field-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.form-control.with-icon {
  padding-left: 2.35rem;
}

.filters-footer {
  margin-top: 0.75rem;
  display: flex;
  justify-content: flex-end;
}

.clear-filters-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.clear-filters-btn:hover {
  color: var(--text-primary);
}

.summary-strip {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

.strip-item {
  padding: 0.9rem 1.1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.strip-item.accent-border {
  border-color: rgba(var(--accent-rgb), 0.45);
}

.strip-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.strip-value {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
}

.strip-value.accent {
  color: var(--accent-color);
}

.batches-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.9rem;
}

.empty-history {
  padding: 2.5rem 1.25rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
}

.empty-icon {
  color: var(--text-muted);
}

.empty-history p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
}

@media (min-width: 640px) {
  .history-top-bar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .summary-strip {
    grid-template-columns: repeat(3, 1fr);
  }

  .strip-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
}

@media (min-width: 900px) {
  .filters-grid {
    grid-template-columns: 1.8fr 1fr 1fr 1fr;
  }

  .batches-list {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
}
</style>

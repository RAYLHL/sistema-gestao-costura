<template>
  <div class="dashboard-page">
    <div class="header-flex">
      <div class="page-header" style="margin-bottom: 0">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Produção, faturamento e despesas do mês atual</p>
      </div>
      <div class="header-actions">
        <RouterLink to="/saidas" class="btn-secondary">
          <ArrowDownCircle :size="18" />
          <span>Registrar Saída</span>
        </RouterLink>
        <RouterLink to="/registrar" class="btn-accent">
          <Plus :size="18" />
          <span>Novo Lote</span>
        </RouterLink>
      </div>
    </div>

    <!-- Resumo Financeiro -->
    <section class="app-card financial-summary-section" aria-label="Resumo financeiro">
      <div class="fin-head">
        <div>
          <h2 class="section-title">Resumo Financeiro</h2>
          <p class="section-subtitle">Faturamento registrado dos lotes e saídas de caixa</p>
        </div>
        <span class="fin-formula-tag">Saldo do mês = Faturamento − Despesas</span>
      </div>

      <div class="fin-cards-row">
        <div class="fin-box accumulated">
          <span class="fin-label">Faturamento acumulado</span>
          <strong class="fin-val positive">{{ formatCurrency(batchStore.totalRevenue) }}</strong>
          <span class="fin-note">Todos os lotes registrados</span>
        </div>

        <div class="fin-box">
          <span class="fin-label">Faturamento do mês</span>
          <strong class="fin-val positive">
            {{ formatCurrency(batchStore.currentMonthRevenue) }}
          </strong>
          <span class="fin-note">{{ currentMonthLabel }}</span>
        </div>

        <div class="fin-box">
          <span class="fin-label">Despesas do mês</span>
          <strong class="fin-val negative">
            {{ formatCurrency(expenseStore.currentMonthExpenses) }}
          </strong>
          <span class="fin-note">{{ currentMonthLabel }}</span>
        </div>

        <div class="fin-box balance" :class="monthlyBalance >= 0 ? 'pos' : 'neg'">
          <span class="fin-label">Saldo do mês</span>
          <strong class="fin-val" :class="monthlyBalance >= 0 ? 'positive' : 'negative'">
            {{ formatCurrency(monthlyBalance) }}
          </strong>
          <span class="fin-note">{{ currentMonthLabel }}</span>
        </div>
      </div>
    </section>

    <!-- Indicadores de produção -->
    <section class="kpi-grid" aria-label="Indicadores de produção">
      <KpiCard
        label="Lotes em andamento"
        :value="formatNumber(batchStore.inProgressBatchesCount)"
        :subtitle="`${formatNumber(batchStore.completedBatchesCount)} concluídos`"
        :icon="Clock"
        icon-bg="rgba(245, 158, 11, 0.14)"
        icon-color="#d97706"
      />
      <KpiCard
        label="Lotes registrados"
        :value="formatNumber(batchStore.totalBatchesCount)"
        :subtitle="`${formatNumber(batchStore.currentMonthBatchCount)} neste mês`"
        :icon="Layers"
        icon-bg="rgba(124, 58, 237, 0.14)"
        icon-color="#7c3aed"
      />
      <KpiCard
        label="Peças cadastradas"
        :value="formatNumber(batchStore.totalPiecesCount)"
        :subtitle="`${formatNumber(batchStore.currentMonthPieces)} neste mês`"
        :icon="Shirt"
        icon-bg="rgba(37, 99, 235, 0.14)"
        icon-color="#2563eb"
      />
    </section>

    <!-- Gráficos (somente mês atual) -->
    <section class="section-block" aria-label="Gráficos do mês atual">
      <DashboardCharts />
    </section>

    <!-- Últimos lotes cadastrados -->
    <section class="section-block" aria-label="Últimos lotes cadastrados">
      <div class="section-top">
        <div>
          <h2 class="section-title">Últimos lotes cadastrados</h2>
          <p class="section-subtitle">Entradas mais recentes registradas no sistema</p>
        </div>
        <RouterLink to="/historico" class="link-all">
          <span>Ver histórico completo</span>
          <ArrowRight :size="16" />
        </RouterLink>
      </div>

      <div v-if="batchStore.recentBatches.length > 0" class="recent-grid">
        <BatchCard
          v-for="batch in batchStore.recentBatches"
          :key="batch.id"
          :batch="batch"
          :show-delete="false"
          :show-complete-action="true"
          @complete="requestCompleteBatch"
        />
      </div>

      <div v-else class="app-card empty-state">
        <PackageOpen :size="36" class="empty-icon" />
        <h3>Nenhum lote cadastrado ainda</h3>
        <p>Comece registrando o primeiro lote de roupas recebido pela sua facção.</p>
        <RouterLink to="/registrar" class="btn-accent">
          <Plus :size="18" />
          <span>Registrar primeiro lote</span>
        </RouterLink>
      </div>
    </section>

    <ConfirmModal
      :open="Boolean(batchToComplete)"
      title="Concluir lote?"
      :message="`Confirmar a conclusão do lote '${batchToComplete?.name}'? A data e hora atual serão registradas.`"
      confirm-label="Sim, concluir"
      variant="success"
      @cancel="batchToComplete = null"
      @confirm="confirmCompleteBatch"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Clock,
  Layers,
  Shirt,
  Plus,
  ArrowRight,
  ArrowDownCircle,
  PackageOpen
} from 'lucide-vue-next';
import type { Batch } from '@/types';
import { useBatchStore } from '@/stores/useBatchStore';
import { useExpenseStore } from '@/stores/useExpenseStore';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import KpiCard from '@/components/KpiCard.vue';
import DashboardCharts from '@/components/DashboardCharts.vue';
import BatchCard from '@/components/BatchCard.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';

const batchStore = useBatchStore();
const expenseStore = useExpenseStore();

const batchToComplete = ref<Batch | null>(null);

const currentMonthLabel = computed(() => batchStore.currentMonthLabel);

const monthlyBalance = computed(() =>
  Number((batchStore.currentMonthRevenue - expenseStore.currentMonthExpenses).toFixed(2))
);

function requestCompleteBatch(batch: Batch) {
  batchToComplete.value = batch;
}

async function confirmCompleteBatch() {
  if (!batchToComplete.value) return;
  await batchStore.completeBatch(batchToComplete.value.id);
  batchToComplete.value = null;
}
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.header-flex {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.header-actions > * {
  flex: 1 1 auto;
}

/* Resumo Financeiro */
.financial-summary-section {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.fin-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.fin-formula-tag {
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-secondary);
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
}

.fin-cards-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 0.65rem;
}

.fin-box {
  background-color: var(--bg-surface-subtle);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 0.85rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.fin-box.accumulated {
  border-color: rgba(var(--accent-rgb), 0.35);
  background-color: rgba(var(--accent-rgb), 0.07);
}

.fin-box.balance.pos {
  border-color: rgba(16, 185, 129, 0.4);
  background-color: rgba(16, 185, 129, 0.07);
}

.fin-box.balance.neg {
  border-color: rgba(239, 68, 68, 0.4);
  background-color: rgba(239, 68, 68, 0.07);
}

.fin-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.fin-val {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-primary);
  word-break: break-word;
}

.fin-val.positive {
  color: #059669;
}

html.dark-theme .fin-val.positive {
  color: #34d399;
}

.fin-val.negative {
  color: #ef4444;
}

.fin-note {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 0.75rem;
}

.section-block {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.5rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--text-primary);
}

.section-subtitle {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.link-all {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--accent-color);
  text-decoration: none;
}

.link-all:hover {
  text-decoration: underline;
}

.recent-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.85rem;
}

.empty-state {
  padding: 2.5rem 1.25rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.empty-icon {
  color: var(--text-muted);
}

.empty-state h3 {
  font-size: 1.05rem;
  font-weight: 700;
}

.empty-state p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  max-width: 380px;
  margin-bottom: 0.5rem;
}

@media (min-width: 640px) {
  .header-flex {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .header-actions > * {
    flex: 0 0 auto;
  }
}

@media (min-width: 960px) {
  .recent-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
}
</style>

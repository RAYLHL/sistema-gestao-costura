<template>
  <!-- Renderizado fora da viewport visível com largura fixa de 880px para garantir PNG nítido e sem cortes em mobile ou desktop -->
  <div class="png-offscreen-wrapper" aria-hidden="true">
    <div ref="reportRef" class="png-sheet">
      <!-- Cabeçalho -->
      <header class="png-header">
        <div>
          <span class="png-brand">GESTÃO DE FACÇÃO DE COSTURA • ATELIÊFLOW</span>
          <h1 class="png-title">Extrato mensal de produção</h1>
          <p class="png-period">Período de referência: <strong>{{ periodLabel }}</strong></p>
        </div>
        <div class="png-meta">
          <span>Relatório gerado em</span>
          <strong>{{ generatedAt }}</strong>
        </div>
      </header>

      <!-- Indicadores -->
      <section class="png-kpis">
        <div class="png-kpi-box">
          <span class="png-kpi-label">Lotes registrados</span>
          <strong class="png-kpi-val">{{ formatNumber(batches.length) }}</strong>
        </div>
        <div class="png-kpi-box">
          <span class="png-kpi-label">Em andamento</span>
          <strong class="png-kpi-val amber">{{ formatNumber(inProgressCount) }}</strong>
        </div>
        <div class="png-kpi-box">
          <span class="png-kpi-label">Concluídos</span>
          <strong class="png-kpi-val green">{{ formatNumber(completedCount) }}</strong>
        </div>
        <div class="png-kpi-box">
          <span class="png-kpi-label">Total de peças</span>
          <strong class="png-kpi-val">{{ formatNumber(totalPieces) }} un.</strong>
        </div>
        <div class="png-kpi-box highlight">
          <span class="png-kpi-label">Faturamento do período</span>
          <strong class="png-kpi-val emerald">{{ formatCurrency(totalRevenue) }}</strong>
        </div>
      </section>

      <!-- Tabela de lotes -->
      <table class="png-table">
        <thead>
          <tr>
            <th>Lote</th>
            <th>Início</th>
            <th>Conclusão</th>
            <th>Status</th>
            <th class="num">Peças</th>
            <th class="num">Valor total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="batch in batches" :key="batch.id">
            <td class="lot-cell">
              <strong>{{ batch.name }}</strong>
              <span class="lot-cat">{{ batch.category }} • {{ formatCurrency(batch.unitPrice) }}/pç</span>
              <span class="lot-cat">Grade: {{ formatSizes(batch.sizes) }}</span>
            </td>
            <td>{{ formatDateBR(batch.startedAt || batch.receivedDate) }}</td>
            <td>{{ batch.completedAt ? formatDateBR(batch.completedAt) : '-' }}</td>
            <td>
              <span
                class="png-status-pill"
                :class="batch.status === 'COMPLETED' ? 'done' : 'wip'"
              >
                {{ batch.status === 'COMPLETED' ? 'Concluído' : 'Em andamento' }}
              </span>
            </td>
            <td class="num">{{ formatNumber(batch.totalPieces) }}</td>
            <td class="num bold">{{ formatCurrency(batch.totalValue) }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Rodapé -->
      <footer class="png-footer">
        <div class="png-footer-note">
          Documento gerado automaticamente pelo sistema AteliêFlow.
        </div>
        <div class="png-footer-totals">
          <div>
            <span>Total geral de peças:</span>
            <strong>{{ formatNumber(totalPieces) }} unidades</strong>
          </div>
          <div>
            <span>Total geral de faturamento:</span>
            <strong class="emerald">{{ formatCurrency(totalRevenue) }}</strong>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Batch } from '@/types';
import { formatCurrency, formatDateBR, formatNumber, formatSizes } from '@/utils/formatters';
import { exportElementToPng } from '@/services/pngExportService';

const props = defineProps<{
  batches: Batch[];
  periodLabel: string;
  fileSlug: string;
}>();

const reportRef = ref<HTMLElement | null>(null);

const generatedAt = computed(() => {
  const now = new Date();
  return `${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })}`;
});

const inProgressCount = computed(
  () => props.batches.filter((b) => b.status === 'IN_PROGRESS').length
);

const completedCount = computed(
  () => props.batches.filter((b) => b.status === 'COMPLETED').length
);

const totalPieces = computed(() =>
  props.batches.reduce((sum, b) => sum + b.totalPieces, 0)
);

const totalRevenue = computed(() =>
  props.batches.reduce((sum, b) => sum + b.totalValue, 0)
);

async function downloadPng() {
  if (!reportRef.value) return;
  await exportElementToPng(reportRef.value, `extrato-producao-${props.fileSlug}.png`);
}

defineExpose({
  downloadPng
});
</script>

<style scoped>
.png-offscreen-wrapper {
  position: fixed;
  left: -10000px;
  top: 0;
  pointer-events: none;
  z-index: -1;
}

.png-sheet {
  width: 880px;
  background-color: #ffffff;
  color: #09090b;
  padding: 36px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  border: 1px solid #e4e4e7;
}

.png-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #09090b;
  padding-bottom: 18px;
  margin-bottom: 22px;
}

.png-brand {
  display: block;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #10b981;
  margin-bottom: 4px;
}

.png-title {
  font-size: 24px;
  font-weight: 800;
  color: #09090b;
  margin: 0;
}

.png-period {
  font-size: 14px;
  color: #3f3f46;
  margin-top: 4px;
}

.png-meta {
  text-align: right;
  font-size: 12px;
  color: #52525b;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.png-meta strong {
  color: #09090b;
}

.png-kpis {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-bottom: 24px;
}

.png-kpi-box {
  background-color: #fafafa;
  border: 1px solid #e4e4e7;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.png-kpi-box.highlight {
  background-color: #ecfdf5;
  border-color: #a7f3d0;
}

.png-kpi-label {
  font-size: 11px;
  font-weight: 600;
  color: #52525b;
}

.png-kpi-val {
  font-size: 16px;
  font-weight: 800;
  color: #09090b;
}

.png-kpi-val.amber {
  color: #d97706;
}

.png-kpi-val.green,
.png-kpi-val.emerald {
  color: #059669;
}

.png-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 24px;
  font-size: 13px;
}

.png-table th {
  background-color: #f4f4f5;
  color: #18181b;
  font-weight: 700;
  text-align: left;
  padding: 10px 12px;
  border-bottom: 2px solid #d4d4d8;
}

.png-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #e4e4e7;
  color: #27272a;
  vertical-align: middle;
}

.png-table th.num,
.png-table td.num {
  text-align: right;
}

.png-table td.bold {
  font-weight: 700;
  color: #09090b;
}

.lot-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.lot-cat {
  font-size: 11px;
  color: #71717a;
}

.png-status-pill {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.png-status-pill.done {
  background-color: #d1fae5;
  color: #065f46;
}

.png-status-pill.wip {
  background-color: #fef3c7;
  color: #92400e;
}

.png-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-top: 16px;
  border-top: 2px solid #09090b;
}

.png-footer-note {
  font-size: 11px;
  color: #71717a;
}

.png-footer-totals {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: right;
  font-size: 14px;
}

.png-footer-totals span {
  color: #52525b;
  margin-right: 6px;
}

.png-footer-totals strong.emerald {
  color: #059669;
  font-size: 17px;
}
</style>

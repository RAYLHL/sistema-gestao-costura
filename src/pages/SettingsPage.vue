<template>
  <div class="settings-page">
    <div class="page-header">
      <h1 class="page-title">Configurações</h1>
      <p class="page-subtitle">Personalize a aparência do sistema, gerencie dados e sua sessão</p>
    </div>

    <div v-if="statusMessage" class="status-toast" role="status">
      <Check :size="18" />
      <span>{{ statusMessage }}</span>
    </div>

    <div class="settings-grid">
      <!-- Tema Light / Dark -->
      <section class="app-card settings-card">
        <div class="card-head">
          <Palette :size="20" class="accent-icon" />
          <div>
            <h2>Aparência e Tema</h2>
            <p>Escolha entre o modo claro minimalista ou escuro confortável</p>
          </div>
        </div>

        <div class="theme-options">
          <button
            type="button"
            class="theme-choice"
            :class="{ selected: settingsStore.theme === 'light' }"
            @click="settingsStore.setTheme('light')"
          >
            <Sun :size="20" />
            <span>Tema Claro</span>
          </button>

          <button
            type="button"
            class="theme-choice"
            :class="{ selected: settingsStore.theme === 'dark' }"
            @click="settingsStore.setTheme('dark')"
          >
            <Moon :size="20" />
            <span>Tema Escuro</span>
          </button>
        </div>
      </section>

      <!-- Cor de destaque -->
      <section class="app-card settings-card">
        <div class="card-head">
          <Sparkles :size="20" class="accent-icon" />
          <div>
            <h2>Cor de destaque</h2>
            <p>Personalize botões, indicadores e gráficos principais</p>
          </div>
        </div>

        <div class="presets-grid">
          <button
            v-for="preset in ACCENT_PRESETS"
            :key="preset.hex"
            type="button"
            class="preset-swatch"
            :class="{ active: settingsStore.accentColor.toLowerCase() === preset.hex.toLowerCase() }"
            :style="{ backgroundColor: preset.hex }"
            :title="preset.name"
            :aria-label="preset.name"
            @click="settingsStore.setAccentColor(preset.hex)"
          >
            <Check
              v-if="settingsStore.accentColor.toLowerCase() === preset.hex.toLowerCase()"
              :size="16"
              color="#ffffff"
            />
          </button>
        </div>

        <div class="custom-color-row">
          <label for="custom-accent-picker" class="form-label" style="margin-bottom: 0">
            Cor personalizada:
          </label>
          <input
            id="custom-accent-picker"
            type="color"
            :value="settingsStore.accentColor"
            class="color-picker-input"
            @input="onCustomColorInput"
          />
        </div>
      </section>

      <!-- Exportação CSV -->
      <section class="app-card settings-card">
        <div class="card-head">
          <Download :size="20" class="accent-icon" />
          <div>
            <h2>Exportar dados (CSV)</h2>
            <p>Baixe uma planilha compatível com Excel contendo todo o histórico de lotes</p>
          </div>
        </div>

        <button
          type="button"
          class="btn-secondary"
          :disabled="batchStore.batches.length === 0"
          @click="handleExportCSV"
        >
          <Download :size="17" />
          <span>Exportar histórico em CSV ({{ batchStore.batches.length }} lotes)</span>
        </button>
      </section>

      <!-- Conta e Sessão -->
      <section class="app-card settings-card">
        <div class="card-head">
          <UserCheck :size="20" class="accent-icon" />
          <div>
            <h2>Sessão e Acesso</h2>
            <p>Conectado como <strong>{{ authStore.currentUsername }}</strong></p>
          </div>
        </div>

        <button type="button" class="btn-secondary" @click="handleLogout">
          <LogOut :size="17" />
          <span>Sair da conta (Logout)</span>
        </button>
      </section>

      <!-- Zona de Perigo: Limpar Registros -->
      <section class="app-card settings-card danger-zone full-width-card">
        <div class="card-head">
          <Trash2 :size="20" style="color: #ef4444" />
          <div>
            <h2>Limpar registros armazenados</h2>
            <p>Remova permanentemente os lotes ou despesas salvos neste dispositivo</p>
          </div>
        </div>

        <div class="danger-buttons-row">
          <button
            type="button"
            class="btn-danger"
            :disabled="batchStore.batches.length === 0"
            @click="clearTarget = 'batches'"
          >
            <Trash2 :size="17" />
            <span>Apagar todos os lotes ({{ batchStore.batches.length }})</span>
          </button>

          <button
            type="button"
            class="btn-danger"
            :disabled="expenseStore.expenses.length === 0"
            @click="clearTarget = 'expenses'"
          >
            <Trash2 :size="17" />
            <span>Apagar todas as despesas ({{ expenseStore.expenses.length }})</span>
          </button>
        </div>
      </section>
    </div>

    <ConfirmModal
      :open="clearTarget !== null"
      :title="clearTarget === 'batches' ? 'Apagar todos os lotes?' : 'Apagar todas as despesas?'"
      :message="
        clearTarget === 'batches'
          ? 'Todos os lotes cadastrados e dados de produção serão removidos permanentemente. Deseja continuar?'
          : 'Todas as saídas de caixa cadastradas serão removidas permanentemente. Deseja continuar?'
      "
      confirm-label="Sim, apagar tudo"
      variant="danger"
      @cancel="clearTarget = null"
      @confirm="handleConfirmClear"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Palette,
  Sun,
  Moon,
  Sparkles,
  Download,
  Trash2,
  Check,
  LogOut,
  UserCheck
} from 'lucide-vue-next';
import { ACCENT_PRESETS, useSettingsStore } from '@/stores/useSettingsStore';
import { useBatchStore } from '@/stores/useBatchStore';
import { useExpenseStore } from '@/stores/useExpenseStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { exportBatchesToCSV } from '@/services/csvExportService';
import ConfirmModal from '@/components/ConfirmModal.vue';

const router = useRouter();
const settingsStore = useSettingsStore();
const batchStore = useBatchStore();
const expenseStore = useExpenseStore();
const authStore = useAuthStore();

const clearTarget = ref<'batches' | 'expenses' | null>(null);
const statusMessage = ref('');

function showFeedback(msg: string) {
  statusMessage.value = msg;
  setTimeout(() => {
    statusMessage.value = '';
  }, 3500);
}

function onCustomColorInput(event: Event) {
  const target = event.target as HTMLInputElement;
  if (target?.value) {
    settingsStore.setAccentColor(target.value);
  }
}

function handleExportCSV() {
  if (batchStore.batches.length === 0) return;
  exportBatchesToCSV(batchStore.batches);
  showFeedback('Arquivo CSV exportado com sucesso.');
}

async function handleLogout() {
  await authStore.logout();
  router.push({ name: 'login' });
}

async function handleConfirmClear() {
  if (clearTarget.value === 'batches') {
    await batchStore.clearAllBatches();
    showFeedback('Todos os registros de lotes foram removidos.');
  } else if (clearTarget.value === 'expenses') {
    await expenseStore.clearAllExpenses();
    showFeedback('Todos os registros de despesas foram removidos.');
  }
  clearTarget.value = null;
}
</script>

<style scoped>
.settings-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.status-toast {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #059669;
  font-size: 0.875rem;
  font-weight: 600;
}

html.dark-theme .status-toast {
  color: #34d399;
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.settings-card {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.settings-card.danger-zone {
  border-color: rgba(239, 68, 68, 0.3);
}

.card-head {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.card-head h2 {
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--text-primary);
}

.card-head p {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin-top: 0.15rem;
}

.accent-icon {
  color: var(--accent-color);
  flex-shrink: 0;
  margin-top: 0.15rem;
}

.theme-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.theme-choice {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 0.85rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background-color: var(--bg-surface-subtle);
  color: var(--text-primary);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.theme-choice.selected {
  border-color: var(--accent-color);
  background-color: rgba(var(--accent-rgb), 0.12);
  color: var(--accent-color);
}

.presets-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.preset-swatch {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.preset-swatch:hover {
  transform: scale(1.08);
}

.preset-swatch.active {
  box-shadow: 0 0 0 2px var(--bg-surface), 0 0 0 4px var(--text-primary);
}

.custom-color-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.color-picker-input {
  width: 42px;
  height: 34px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: none;
  cursor: pointer;
}

.danger-buttons-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (min-width: 900px) {
  .settings-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }

  .full-width-card {
    grid-column: span 2;
  }
}
</style>

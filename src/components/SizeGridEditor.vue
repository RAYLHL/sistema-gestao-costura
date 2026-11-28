<template>
  <div class="size-grid-editor">
    <div class="size-add-grid">
      <div class="field-group">
        <label :for="`size-label-${uid}`" class="form-label">Tamanho</label>
        <input
          :id="`size-label-${uid}`"
          v-model="newLabel"
          type="text"
          class="form-control"
          placeholder="Ex: 12, P, 4 anos, Único"
          maxlength="20"
          @input="onLabelInput"
          @keydown.enter.prevent="addSize"
        />
      </div>

      <div class="field-group">
        <label :for="`size-qty-${uid}`" class="form-label">Quantidade de peças</label>
        <input
          :id="`size-qty-${uid}`"
          v-model.number="newQuantity"
          type="number"
          min="1"
          step="1"
          inputmode="numeric"
          class="form-control"
          placeholder="0"
          @keydown.enter.prevent="addSize"
        />
      </div>

      <button type="button" class="btn-secondary add-size-btn" @click="addSize">
        <Plus :size="18" />
        <span>Adicionar tamanho</span>
      </button>
    </div>

    <p v-if="localError" class="error-text" role="alert">{{ localError }}</p>

    <div v-if="sizes.length > 0" class="sizes-table">
      <div class="sizes-table-head" aria-hidden="true">
        <span>Tamanho</span>
        <span>Quantidade</span>
        <span>Ação</span>
      </div>

      <div v-for="(size, index) in sizes" :key="`${size.tamanho}-${index}`" class="size-row">
        <span class="size-tag">{{ size.tamanho }}</span>

        <div class="size-qty-cell">
          <input
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            class="form-control size-qty-input"
            :value="size.quantidade"
            :aria-label="`Quantidade do tamanho ${size.tamanho}`"
            @change="commitQuantity(index, $event)"
          />
          <span class="size-unit">peças</span>
        </div>

        <button
          type="button"
          class="remove-size-btn"
          :aria-label="`Remover tamanho ${size.tamanho}`"
          title="Remover tamanho"
          @click="removeSize(index)"
        >
          <Trash2 :size="16" />
        </button>
      </div>
    </div>

    <p v-else class="sizes-empty">
      Nenhum tamanho cadastrado ainda. Informe o tamanho e a quantidade acima.
    </p>

    <div v-if="sizes.length > 0" class="sizes-footer">
      <span>{{ sizes.length }} {{ sizes.length === 1 ? 'tamanho' : 'tamanhos' }}</span>
      <strong>{{ formatNumber(totalPieces) }} peças</strong>
    </div>

    <p v-if="error" class="error-text" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { Plus, Trash2 } from 'lucide-vue-next';
import type { BatchSize } from '@/types';
import { normalizeSizeLabel } from '@/domain/batchDomain';
import { formatNumber } from '@/utils/formatters';

const props = defineProps<{
  modelValue: BatchSize[];
  error?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: BatchSize[]): void;
}>();

const uid = useId();

const newLabel = ref('');
const newQuantity = ref<number | null>(null);
const localError = ref('');

// Converte o campo Tamanho para UPPERCASE enquanto digita.
function onLabelInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const upper = input.value.toUpperCase();
  if (input.value !== upper) {
    input.value = upper;
    newLabel.value = upper;
  } else {
    newLabel.value = input.value;
  }
}

const sizes = computed<BatchSize[]>(() => props.modelValue || []);

const totalPieces = computed(() =>
  sizes.value.reduce((sum, size) => sum + (Number(size.quantidade) || 0), 0)
);

function addSize() {
  localError.value = '';
  const label = normalizeSizeLabel(newLabel.value);

  if (!label) {
    localError.value = 'Informe a identificação do tamanho.';
    return;
  }

  const quantity = Number(newQuantity.value);
  if (!Number.isFinite(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
    localError.value = 'Informe uma quantidade inteira maior que zero.';
    return;
  }

  const duplicated = sizes.value.some(
    (size) => normalizeSizeLabel(size.tamanho).toLowerCase() === label.toLowerCase()
  );

  if (duplicated) {
    localError.value = `O tamanho "${label}" já foi cadastrado. Altere a quantidade na lista abaixo.`;
    return;
  }

  emit('update:modelValue', [...sizes.value, { tamanho: label, quantidade: quantity }]);
  newLabel.value = '';
  newQuantity.value = null;
}

function removeSize(index: number) {
  localError.value = '';
  emit(
    'update:modelValue',
    sizes.value.filter((_, itemIndex) => itemIndex !== index)
  );
}

function commitQuantity(index: number, event: Event) {
  const input = event.target as HTMLInputElement;
  const quantity = Math.floor(Number(input.value));
  const current = sizes.value[index];

  if (!current || !Number.isFinite(quantity) || quantity < 1) {
    localError.value = 'A quantidade deve ser um número inteiro maior que zero.';
    input.value = String(current?.quantidade ?? 1);
    return;
  }

  localError.value = '';
  emit(
    'update:modelValue',
    sizes.value.map((size, itemIndex) =>
      itemIndex === index ? { ...size, quantidade: quantity } : size
    )
  );
}
</script>

<style scoped>
.size-grid-editor {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.size-add-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
}

.add-size-btn {
  width: 100%;
}

.sizes-table {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.sizes-table-head,
.size-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 122px 44px;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.75rem;
}

.sizes-table-head {
  background-color: var(--bg-surface-subtle);
  border-bottom: 1px solid var(--border-color);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
}

.size-row + .size-row {
  border-top: 1px solid var(--border-color);
}

.size-tag {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary);
  word-break: break-word;
}

.size-qty-cell {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.size-qty-input {
  min-height: 38px;
  padding: 0.35rem 0.5rem;
  text-align: right;
  font-weight: 700;
}

.size-unit {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.remove-size-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--bg-surface-subtle);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}

.remove-size-btn:hover {
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.4);
  background-color: rgba(239, 68, 68, 0.08);
}

.sizes-empty {
  padding: 1rem;
  text-align: center;
  font-size: 0.83rem;
  color: var(--text-muted);
  background-color: var(--bg-surface-subtle);
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-md);
}

.sizes-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.sizes-footer strong {
  color: var(--text-primary);
}

@media (min-width: 600px) {
  .size-add-grid {
    grid-template-columns: minmax(0, 1fr) 160px auto;
    align-items: end;
  }

  .add-size-btn {
    width: auto;
    white-space: nowrap;
  }
}
</style>

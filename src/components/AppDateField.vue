<template>
  <div class="app-date-field">
    <DatePicker
      :model-value="dateValue"
      date-format="dd/mm/yy"
      placeholder="DD/MM/AAAA"
      :input-id="id"
      :show-icon="true"
      icon-display="input"
      :manual-input="true"
      :show-on-focus="false"
      :show-clear="false"
      :invalid="Boolean(error)"
      :auto-z-index="true"
      append-to="body"
      :pt="{ pcInputText: { root: { inputmode: 'text', autocomplete: 'off' } } }"
      @update:model-value="handleUpdate"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import DatePicker from 'primevue/datepicker';
import { formatDateToISO, parseISODate } from '@/utils/formatters';

const props = defineProps<{
  modelValue: string;
  id?: string;
  error?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const dateValue = computed<Date | null>(() => parseISODate(props.modelValue));

function handleUpdate(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    emit('update:modelValue', formatDateToISO(value));
    return;
  }
  if (value === null || value === undefined) {
    emit('update:modelValue', '');
  }
}
</script>

<style scoped>
.app-date-field {
  width: 100%;
  min-width: 0;
}

.app-date-field :deep(.p-datepicker) {
  display: block;
  width: 100%;
}

.app-date-field :deep(.p-datepicker-input) {
  width: 100%;
  min-height: 44px;
  padding: 0.625rem 2.6rem 0.625rem 0.875rem;
  font-size: 1rem;
  font-family: inherit;
  color: var(--text-primary);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  box-shadow: none;
}

.app-date-field :deep(.p-datepicker-input:focus) {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.16);
}

.app-date-field :deep(.p-datepicker-input[aria-invalid='true']) {
  border-color: #ef4444;
}

.app-date-field :deep(.p-datepicker-input-icon-container) {
  right: 0.8rem;
  color: var(--text-secondary);
  cursor: pointer;
}

@media (min-width: 768px) {
  .app-date-field :deep(.p-datepicker-input) {
    font-size: 0.9375rem;
  }
}
</style>

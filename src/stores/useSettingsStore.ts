import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import type { ThemeMode } from '@/types';
import { settingsRepository } from '@/services/storageService';

export interface AccentPreset {
  name: string;
  hex: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { name: 'Esmeralda', hex: '#10b981' },
  { name: 'Azul Cobalto', hex: '#2563eb' },
  { name: 'Índigo', hex: '#4f46e5' },
  { name: 'Violeta', hex: '#7c3aed' },
  { name: 'Rosa', hex: '#e11d48' },
  { name: 'Âmbar', hex: '#d97706' },
  { name: 'Ciano', hex: '#0891b2' },
  { name: 'Preto Puro', hex: '#18181b' }
];

function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return '16, 185, 129';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

export const useSettingsStore = defineStore('settings', () => {
  const saved = settingsRepository.get();
  const theme = ref<ThemeMode>(saved.theme);
  const accentColor = ref<string>(saved.accentColor);

  function applyVisualPreferences() {
    const root = document.documentElement;
    if (theme.value === 'dark') {
      root.classList.add('dark-theme');
    } else {
      root.classList.remove('dark-theme');
    }

    const effectiveAccent =
      theme.value === 'dark' && accentColor.value.toLowerCase() === '#18181b'
        ? '#f4f4f5'
        : accentColor.value;

    root.style.setProperty('--accent-color', effectiveAccent);
    root.style.setProperty('--accent-rgb', hexToRgbString(effectiveAccent));
  }

  function setTheme(newTheme: ThemeMode) {
    theme.value = newTheme;
  }

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
  }

  function setAccentColor(hex: string) {
    accentColor.value = hex;
  }

  watch(
    [theme, accentColor],
    () => {
      settingsRepository.save({
        theme: theme.value,
        accentColor: accentColor.value
      });
      applyVisualPreferences();
    },
    { immediate: true }
  );

  return {
    theme,
    accentColor,
    setTheme,
    toggleTheme,
    setAccentColor,
    applyVisualPreferences
  };
});

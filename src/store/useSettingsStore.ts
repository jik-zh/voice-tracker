import { create } from 'zustand';
import type { Settings } from '@/types';
import { STORAGE_KEYS } from '@/types';

type Theme = 'light' | 'dark';

function loadSettings(): Settings {
  const fallback: Settings = {
    lang: 'zh-CN',
    theme: 'light',
    updatedAt: Date.now(),
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function saveSettings(s: Settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(s));
  } catch {
    // ignore
  }
}

interface SettingsState extends Settings {
  setLang: (lang: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...loadSettings(),
  setLang: (lang) =>
    set((s) => {
      const next = { ...s, lang, updatedAt: Date.now() };
      saveSettings(next);
      return next;
    }),
  setTheme: (theme) =>
    set((s) => {
      const next = { ...s, theme, updatedAt: Date.now() };
      saveSettings(next);
      return next;
    }),
  toggleTheme: () =>
    set((s) => {
      const theme: Theme = s.theme === 'light' ? 'dark' : 'light';
      const next = { ...s, theme, updatedAt: Date.now() };
      saveSettings(next);
      return next;
    }),
}));

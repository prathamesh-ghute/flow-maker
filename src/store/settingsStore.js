import { create } from 'zustand';
import { DEFAULT_SETTINGS } from '../database/db';
import { projectRepository } from '../database/projectRepository';

function applyThemeToDom(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const useSettingsStore = create((set, get) => ({
  ...DEFAULT_SETTINGS,
  loaded: false,

  loadSettings: async () => {
    try {
      const settings = await projectRepository.getSettings();
      applyThemeToDom(settings.theme);
      set({ ...settings, loaded: true });
    } catch (err) {
      console.error('Failed to load settings:', err);
      set({ loaded: true });
    }
  },

  setTheme: async (theme) => {
    applyThemeToDom(theme);
    const next = {
      id: 'app-settings',
      theme,
      preferences: get().preferences,
      editorSettings: get().editorSettings,
    };
    set({ theme });
    try {
      await projectRepository.saveSettings(next);
    } catch (err) {
      console.error('Failed to save theme:', err);
    }
  },

  toggleTheme: async () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    await get().setTheme(nextTheme);
  },

  updateEditorSettings: async (partial) => {
    const editorSettings = { ...get().editorSettings, ...partial };
    const next = {
      id: 'app-settings',
      theme: get().theme,
      preferences: get().preferences,
      editorSettings,
    };
    set({ editorSettings });
    try {
      await projectRepository.saveSettings(next);
    } catch (err) {
      console.error('Failed to save editor settings:', err);
    }
  },

  updatePreferences: async (partial) => {
    const preferences = { ...get().preferences, ...partial };
    const next = {
      id: 'app-settings',
      theme: get().theme,
      preferences,
      editorSettings: get().editorSettings,
    };
    set({ preferences });
    try {
      await projectRepository.saveSettings(next);
    } catch (err) {
      console.error('Failed to save preferences:', err);
    }
  },

  resetSettings: async () => {
    applyThemeToDom(DEFAULT_SETTINGS.theme);
    set({ ...DEFAULT_SETTINGS, loaded: true });
    try {
      await projectRepository.saveSettings(DEFAULT_SETTINGS);
    } catch (err) {
      console.error('Failed to reset settings:', err);
    }
  },
}));

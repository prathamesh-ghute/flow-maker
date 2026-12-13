import React, { useState } from 'react';
import { Keyboard, Moon, RotateCcw, Sun } from 'lucide-react';
import { AppHeader } from '../components/common/AppHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { KEYBOARD_SHORTCUTS } from '../constants/shortcuts';
import { useSettingsStore } from '../store/settingsStore';

export default function Settings() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const preferences = useSettingsStore((s) => s.preferences);
  const editorSettings = useSettingsStore((s) => s.editorSettings);
  const updatePreferences = useSettingsStore((s) => s.updatePreferences);
  const updateEditorSettings = useSettingsStore((s) => s.updateEditorSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const [resetOpen, setResetOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AppHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Customize appearance, canvas defaults, and local editor behavior.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        </div>

        {/* Appearance */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-semibold mb-1">Appearance</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Choose between a clean light workspace or dark mode.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-sm">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                theme === 'light'
                  ? 'border-blue-600 bg-blue-50/70 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sun className="w-4 h-4" />
              Light Theme
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                theme === 'dark'
                  ? 'border-blue-600 bg-blue-50/70 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Moon className="w-4 h-4" />
              Dark Theme
            </button>
          </div>
        </section>

        {/* Editor Defaults */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold mb-1">Canvas & Editor</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure default edge routing, grid, and autosave behavior.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Default Connection Style
              </label>
              <select
                value={editorSettings.defaultEdgeStyle}
                onChange={(e) =>
                  updateEditorSettings({ defaultEdgeStyle: e.target.value })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="smoothstep">Smooth Step</option>
                <option value="bezier">Bezier Curve</option>
                <option value="straight">Straight Line</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Autosave Debounce (ms)
              </label>
              <select
                value={editorSettings.autoSaveDelay}
                onChange={(e) =>
                  updateEditorSettings({
                    autoSaveDelay: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value={400}>Fast (400ms)</option>
                <option value={800}>Balanced (800ms)</option>
                <option value={1500}>Relaxed (1500ms)</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {[
              {
                key: 'showMiniMap',
                label: 'Show MiniMap on canvas',
                value: editorSettings.showMiniMap,
                onChange: (v) => updateEditorSettings({ showMiniMap: v }),
              },
              {
                key: 'showGrid',
                label: 'Show background grid',
                value: editorSettings.showGrid,
                onChange: (v) => updateEditorSettings({ showGrid: v }),
              },
              {
                key: 'snapToGrid',
                label: 'Snap nodes to grid (16px)',
                value: editorSettings.snapToGrid,
                onChange: (v) => updateEditorSettings({ snapToGrid: v }),
              },
              {
                key: 'animatedEdges',
                label: 'Animate new connections by default',
                value: editorSettings.animatedEdges,
                onChange: (v) => updateEditorSettings({ animatedEdges: v }),
              },
              {
                key: 'confirmBeforeDelete',
                label: 'Confirm before deleting projects',
                value: preferences.confirmBeforeDelete,
                onChange: (v) =>
                  updatePreferences({ confirmBeforeDelete: v }),
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between py-1.5 cursor-pointer"
              >
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(item.value)}
                  onChange={(e) => item.onChange(e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Keyboard className="w-4 h-4 text-slate-500" />
            <h2 className="text-base font-semibold">Keyboard Shortcuts</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {KEYBOARD_SHORTCUTS.map((sc) => (
              <div
                key={sc.description}
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
              >
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {sc.description}
                </span>
                <div className="flex items-center gap-1">
                  {sc.keys.map((k) => (
                    <kbd
                      key={k}
                      className="px-1.5 py-0.5 text-[11px] font-mono rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-2xs"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ConfirmDialog
        open={resetOpen}
        title="Reset Settings"
        message="Restore all appearance and editor preferences to their default values?"
        confirmLabel="Reset"
        variant="primary"
        onConfirm={async () => {
          await resetSettings();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}

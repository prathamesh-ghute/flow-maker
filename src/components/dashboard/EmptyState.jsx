import React from 'react';
import { LayoutTemplate, Plus, Upload, Workflow } from 'lucide-react';

export function EmptyState({ onCreateNew, onBrowseTemplates, onImportJSON }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-10 sm:p-14 text-center max-w-2xl mx-auto mt-6">
      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
        <Workflow className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Design your first website architecture
      </h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
        Plan page hierarchies, navigation flows, authentication journeys, and
        application structures visually. Everything is saved locally in your
        browser.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Project
        </button>

        <button
          type="button"
          onClick={onBrowseTemplates}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <LayoutTemplate className="w-4 h-4" />
          Start from Template
        </button>

        <button
          type="button"
          onClick={onImportJSON}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Import JSON
        </button>
      </div>
    </div>
  );
}

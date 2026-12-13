import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, GitFork, Layers, LayoutTemplate, Trash2 } from 'lucide-react';
import { AppHeader } from '../components/common/AppHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PROJECT_TEMPLATES } from '../constants/templates';
import { useProjectStore } from '../store/projectStore';

export default function Templates() {
  const navigate = useNavigate();
  const createProject = useProjectStore((s) => s.createProject);
  const customTemplates = useProjectStore((s) => s.customTemplates);
  const fetchCustomTemplates = useProjectStore((s) => s.fetchCustomTemplates);
  const deleteCustomTemplate = useProjectStore((s) => s.deleteCustomTemplate);

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchCustomTemplates();
  }, [fetchCustomTemplates]);

  const handleUseTemplate = async (template) => {
    const created = await createProject({
      name: template.name,
      description: template.description,
      nodes: JSON.parse(JSON.stringify(template.nodes || [])),
      edges: JSON.parse(JSON.stringify(template.edges || [])),
    });
    navigate(`/editor/${created.id}`);
  };

  const allTemplates = [
    ...customTemplates.map((t) => ({ ...t, isCustom: true })),
    ...PROJECT_TEMPLATES.map((t) => ({ ...t, isCustom: false })),
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AppHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            <LayoutTemplate className="w-3.5 h-3.5" />
            Starter Blueprints
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Architecture Templates
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Jumpstart your diagram with pre-built sitemaps, e-commerce flows,
            authentication diagrams, or your own saved templates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/60">
                    {tpl.category}
                  </span>

                  {tpl.isCustom && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tpl)}
                      title="Delete custom template"
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {tpl.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    {tpl.nodes?.length || 0} nodes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="w-3.5 h-3.5" />
                    {tpl.edges?.length || 0} edges
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleUseTemplate(tpl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Use Template
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Custom Template"
        message={`Delete custom template "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteCustomTemplate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

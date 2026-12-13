import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  LayoutTemplate,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import { AppHeader } from '../components/common/AppHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PromptDialog } from '../components/common/PromptDialog';
import { EmptyState } from '../components/dashboard/EmptyState';
import { ProjectCard } from '../components/dashboard/ProjectCard';
import { useProjectStore } from '../store/projectStore';
import { useSettingsStore } from '../store/settingsStore';
import { exportProjectJSON, parseProjectJSONFile } from '../utils/importProject';

export default function Dashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const projects = useProjectStore((s) => s.projects);
  const loading = useProjectStore((s) => s.loading);
  const error = useProjectStore((s) => s.error);
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  const createProject = useProjectStore((s) => s.createProject);
  const renameProject = useProjectStore((s) => s.renameProject);
  const duplicateProject = useProjectStore((s) => s.duplicateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);

  const confirmBeforeDelete = useSettingsStore(
    (s) => s.preferences?.confirmBeforeDelete ?? true
  );

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [importError, setImportError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
    );
  }, [projects, search]);

  const handleCreateProject = async ({ name, description }) => {
    const starterNode = {
      id: `node-home-${Date.now()}`,
      type: 'pageNode',
      position: { x: 280, y: 120 },
      data: {
        nodeKind: 'home',
        title: 'Home Page',
        url: '/',
        description: 'Main entry point of the website',
        color: '#2563EB',
        notes: '',
      },
    };
    const created = await createProject({
      name,
      description,
      nodes: [starterNode],
      edges: [],
    });
    setCreateOpen(false);
    navigate(`/editor/${created.id}`);
  };

  const handleRenameConfirm = async ({ name }) => {
    if (!renameTarget) return;
    await renameProject(renameTarget.id, name);
    setRenameTarget(null);
  };

  const handleDeleteClick = (project) => {
    if (!confirmBeforeDelete) {
      deleteProject(project.id);
    } else {
      setDeleteTarget(project);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await deleteProject(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleImportClick = () => {
    setImportError(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = await parseProjectJSONFile(file);
      const created = await createProject(parsed);
      navigate(`/editor/${created.id}`);
    } catch (err) {
      setImportError(err.message || 'Failed to import project JSON.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AppHeader
        rightActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleImportClick}
              title="Import Project JSON"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          </div>
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Your Projects
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Visual website sitemaps, navigation flows, and user journeys stored
              locally.
            </p>
          </div>

          {projects.length > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {(error || importError) && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{importError || error}</span>
            </div>
            <button
              type="button"
              onClick={() => setImportError(null)}
              className="text-xs font-medium underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            onCreateNew={() => setCreateOpen(true)}
            onBrowseTemplates={() => navigate('/templates')}
            onImportJSON={handleImportClick}
          />
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No projects match &ldquo;{search}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-3 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpen={(id) => navigate(`/editor/${id}`)}
                  onRename={(p) => setRenameTarget(p)}
                  onDuplicate={duplicateProject}
                  onExportJSON={exportProjectJSON}
                  onDelete={handleDeleteClick}
                />
              ))}
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing {filteredProjects.length} of {projects.length} local{' '}
                {projects.length === 1 ? 'project' : 'projects'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/templates')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                Explore starter templates
              </button>
            </div>
          </>
        )}
      </main>

      <PromptDialog
        open={createOpen}
        title="Create New Project"
        description="Start a new website architecture diagram with a Home Page node."
        showDescriptionField
        confirmLabel="Create Project"
        onConfirm={handleCreateProject}
        onCancel={() => setCreateOpen(false)}
      />

      <PromptDialog
        open={Boolean(renameTarget)}
        title="Rename Project"
        initialName={renameTarget?.name || ''}
        confirmLabel="Save Name"
        onConfirm={handleRenameConfirm}
        onCancel={() => setRenameTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

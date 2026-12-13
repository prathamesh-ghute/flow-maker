import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { NODE_CATEGORIES, NODE_DEFINITIONS } from '../../constants/nodeTypes';
import { useProjectStore } from '../../store/projectStore';
import { NodeIcon } from '../common/NodeIcon';

export function NodeLibrarySidebar({
  collapsed,
  onToggleCollapse,
  onAddNode,
  onOpenCustomNodeDialog,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const customNodes = useProjectStore((s) => s.customNodes);
  const fetchCustomNodes = useProjectStore((s) => s.fetchCustomNodes);
  const deleteCustomNode = useProjectStore((s) => s.deleteCustomNode);

  useEffect(() => {
    fetchCustomNodes();
  }, [fetchCustomNodes]);

  const filteredBuiltIn = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NODE_DEFINITIONS.filter((def) => {
      const matchesCategory = category === 'all' || def.category === category;
      const matchesSearch =
        !q ||
        def.label.toLowerCase().includes(q) ||
        def.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const filteredCustom = useMemo(() => {
    if (category !== 'all' && category !== 'custom') return [];
    const q = search.trim().toLowerCase();
    return customNodes.filter(
      (def) =>
        !q ||
        def.label.toLowerCase().includes(q) ||
        (def.description || '').toLowerCase().includes(q)
    );
  }, [customNodes, search, category]);

  const handleDragStart = (event, def, isSavedCustom = false) => {
    if (isSavedCustom) {
      event.dataTransfer.setData(
        'application/flowmap-custom-node',
        JSON.stringify({
          title: def.defaultTitle || def.label,
          url: def.defaultUrl || '',
          description: def.description || '',
          color: def.defaultColor || '#2563EB',
          customIcon: def.icon || 'Box',
          customTypeLabel: def.badgeLabel || 'Custom',
        })
      );
    } else {
      event.dataTransfer.setData('application/flowmap-node', def.type);
    }
    event.dataTransfer.effectAllowed = 'move';
  };

  if (collapsed) {
    return (
      <aside className="hidden md:flex w-10 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-col items-center py-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Expand Node Library"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="absolute md:static inset-y-0 left-0 z-40 w-72 sm:w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full overflow-hidden shadow-2xl md:shadow-none">
      <div className="px-3.5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Node Library
        </span>
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Collapse sidebar"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 space-y-2.5 border-b border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={onOpenCustomNodeDialog}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Create Custom Node
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nodes..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {NODE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors ${
                category === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
          {customNodes.length > 0 && (
            <button
              type="button"
              onClick={() => setCategory('custom')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors ${
                category === 'custom'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Saved ({customNodes.length})
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {filteredCustom.length > 0 && (
          <div className="mb-2 space-y-1.5">
            <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              My Custom Nodes
            </div>
            {filteredCustom.map((def) => (
              <div
                key={def.id}
                draggable
                onDragStart={(e) => handleDragStart(e, def, true)}
                onClick={() =>
                  onAddNode('custom', {
                    title: def.defaultTitle || def.label,
                    url: def.defaultUrl || '',
                    description: def.description || '',
                    color: def.defaultColor || '#2563EB',
                    customIcon: def.icon || 'Box',
                    customTypeLabel: def.badgeLabel || 'Custom',
                  })
                }
                title="Drag onto canvas or click to add"
                className="group flex items-center gap-2.5 p-2 rounded-lg border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/20 dark:bg-blue-950/20 hover:border-blue-400 cursor-grab active:cursor-grabbing transition-all"
              >
                <div
                  className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${def.defaultColor}18`,
                    color: def.defaultColor,
                  }}
                >
                  <NodeIcon name={def.icon} className="w-3.5 h-3.5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {def.label}
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                    {def.description || def.defaultUrl || 'Custom node'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCustomNode(def.id);
                  }}
                  title="Delete from library"
                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-rose-600 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {filteredBuiltIn.length === 0 && filteredCustom.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">
            No matching node types
          </p>
        ) : (
          filteredBuiltIn.map((def) => (
            <div
              key={def.type}
              draggable
              onDragStart={(e) => handleDragStart(e, def, false)}
              onClick={() => onAddNode(def.type)}
              title="Drag onto canvas or click to add"
              className="group flex items-center gap-2.5 p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 cursor-grab active:cursor-grabbing transition-all"
            >
              <div
                className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${def.defaultColor}18`,
                  color: def.defaultColor,
                }}
              >
                <NodeIcon name={def.icon} className="w-3.5 h-3.5" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {def.label}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                  {def.description}
                </div>
              </div>

              <Plus className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
            </div>
          ))
        )}
      </div>

      <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500">
        Drag to canvas or click to insert
      </div>
    </aside>
  );
}

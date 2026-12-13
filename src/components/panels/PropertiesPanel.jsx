import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { EDGE_COLOR_PRESETS, NODE_COLOR_PRESETS } from '../../constants/colors';
import { NODE_DEFINITIONS } from '../../constants/nodeTypes';
import { useEditorStore } from '../../store/editorStore';
import { AVAILABLE_NODE_ICONS } from '../../constants/icons';
import { NodeIcon } from '../common/NodeIcon';

export function PropertiesPanel({
  collapsed,
  onToggleCollapse,
  onCenterNode,
}) {
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const projectDescription = useEditorStore((s) => s.projectDescription);
  const setProjectMeta = useEditorStore((s) => s.setProjectMeta);
  const updateNodeData = useEditorStore((s) => s.updateNodeData);
  const changeNodeKind = useEditorStore((s) => s.changeNodeKind);
  const deleteNodes = useEditorStore((s) => s.deleteNodes);
  const updateEdgeData = useEditorStore((s) => s.updateEdgeData);
  const deleteEdges = useEditorStore((s) => s.deleteEdges);
  const duplicateSelected = useEditorStore((s) => s.duplicateSelected);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);
  const highlightConnections = useEditorStore((s) => s.highlightConnections);
  const setHighlightConnections = useEditorStore(
    (s) => s.setHighlightConnections
  );

  const selectedNodes = nodes.filter((n) => n.selected);
  const selectedEdges = edges.filter((e) => e.selected);
  const singleNode = selectedNodes.length === 1 ? selectedNodes[0] : null;
  const singleEdge =
    selectedNodes.length === 0 && selectedEdges.length === 1
      ? selectedEdges[0]
      : null;

  if (collapsed) {
    return (
      <aside className="hidden md:flex w-10 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-col items-center py-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Expand Properties"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="absolute md:static inset-y-0 right-0 z-40 w-72 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full overflow-hidden shadow-2xl md:shadow-none">
      <div className="px-3.5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {singleNode
            ? 'Node Properties'
            : singleEdge
              ? 'Connection Properties'
              : 'Inspector'}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Collapse panel"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {singleNode ? (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Node Type
              </label>
              <select
                value={singleNode.data?.nodeKind || 'normal'}
                onChange={(e) =>
                  changeNodeKind(singleNode.id, e.target.value)
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {NODE_DEFINITIONS.map((def) => (
                  <option key={def.type} value={def.type}>
                    {def.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Title
              </label>
              <input
                type="text"
                value={singleNode.data?.title || ''}
                onChange={(e) =>
                  updateNodeData(singleNode.id, { title: e.target.value })
                }
                placeholder="Page or step name"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                URL / Path
              </label>
              <input
                type="text"
                value={singleNode.data?.url || ''}
                onChange={(e) =>
                  updateNodeData(singleNode.id, { url: e.target.value })
                }
                placeholder="/example-route"
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={singleNode.data?.description || ''}
                onChange={(e) =>
                  updateNodeData(singleNode.id, { description: e.target.value })
                }
                placeholder="Purpose of this page or step..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {NODE_COLOR_PRESETS.map((c) => {
                  const active =
                    (singleNode.data?.color || '#2563EB').toLowerCase() ===
                    c.value.toLowerCase();
                  return (
                    <button
                      key={c.value}
                      type="button"
                      title={c.name}
                      onClick={() =>
                        updateNodeData(singleNode.id, { color: c.value })
                      }
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        active
                          ? 'scale-110 border-slate-900 dark:border-white'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.value }}
                    />
                  );
                })}
                <input
                  type="color"
                  value={singleNode.data?.color || '#2563EB'}
                  onChange={(e) =>
                    updateNodeData(singleNode.id, { color: e.target.value })
                  }
                  title="Custom color"
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Notes
              </label>
              <textarea
                rows={3}
                value={singleNode.data?.notes || ''}
                onChange={(e) =>
                  updateNodeData(singleNode.id, { notes: e.target.value })
                }
                placeholder="Implementation notes, requirements, or edge cases..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-y"
              />
            </div>

            {singleNode.type !== 'decisionNode' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Custom Icon
                </label>
                <div className="grid grid-cols-7 gap-1 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 max-h-28 overflow-y-auto">
                  {AVAILABLE_NODE_ICONS.map((iconName) => {
                    const active = singleNode.data?.customIcon === iconName;
                    return (
                      <button
                        key={iconName}
                        type="button"
                        title={iconName}
                        onClick={() =>
                          updateNodeData(singleNode.id, { customIcon: iconName })
                        }
                        className={`p-1.5 rounded flex items-center justify-center transition-colors ${
                          active
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        <NodeIcon name={iconName} className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCenterNode(singleNode)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Crosshair className="w-3.5 h-3.5" />
                Center
              </button>
              <button
                type="button"
                onClick={() => deleteNodes([singleNode.id])}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </>
        ) : singleEdge ? (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Connection Label
              </label>
              <input
                type="text"
                value={singleEdge.data?.label || ''}
                onChange={(e) =>
                  updateEdgeData(singleEdge.id, { label: e.target.value })
                }
                placeholder="e.g., Success, Click CTA, Yes..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Line Style
              </label>
              <select
                value={singleEdge.data?.edgeStyle || 'smoothstep'}
                onChange={(e) =>
                  updateEdgeData(singleEdge.id, { edgeStyle: e.target.value })
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="smoothstep">Smooth Step</option>
                <option value="bezier">Bezier Curve</option>
                <option value="straight">Straight Line</option>
              </select>
            </div>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Animated Flow
              </span>
              <input
                type="checkbox"
                checked={Boolean(singleEdge.animated)}
                onChange={(e) =>
                  updateEdgeData(singleEdge.id, { animated: e.target.checked })
                }
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </label>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Line Color
              </label>
              <div className="flex flex-wrap gap-2">
                {EDGE_COLOR_PRESETS.map((c) => {
                  const active =
                    (singleEdge.data?.color || '#64748B').toLowerCase() ===
                    c.value.toLowerCase();
                  return (
                    <button
                      key={c.value}
                      type="button"
                      title={c.name}
                      onClick={() =>
                        updateEdgeData(singleEdge.id, { color: c.value })
                      }
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        active
                          ? 'scale-110 border-slate-900 dark:border-white'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.value }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => deleteEdges([singleEdge.id])}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Connection
              </button>
            </div>
          </>
        ) : selectedNodes.length > 1 ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              <strong>{selectedNodes.length}</strong> nodes selected.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={duplicateSelected}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate Selected
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Total Pages / Nodes
                </span>
                <span className="font-semibold">{nodes.length}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Connections
                </span>
                <span className="font-semibold">{edges.length}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Project Description
              </label>
              <textarea
                rows={3}
                value={projectDescription}
                onChange={(e) =>
                  setProjectMeta({ description: e.target.value })
                }
                placeholder="Describe this website architecture..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
              />
            </div>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                Highlight connected nodes on select
              </span>
              <input
                type="checkbox"
                checked={highlightConnections}
                onChange={(e) => setHighlightConnections(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </label>

            <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
              Select any node or connection line on the canvas to edit its
              properties, colors, or labels.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

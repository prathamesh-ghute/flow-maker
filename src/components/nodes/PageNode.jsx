import React, { memo, useRef, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { StickyNote } from 'lucide-react';
import { getColorPreset } from '../../constants/colors';
import { getNodeDefinition } from '../../constants/nodeTypes';
import { useEditorStore } from '../../store/editorStore';
import { NodeIcon } from '../common/NodeIcon';

function PageNodeComponent({ id, data, selected }) {
  const updateNodeData = useEditorStore((s) => s.updateNodeData);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const inputRef = useRef(null);

  const def = getNodeDefinition(data.nodeKind);
  const color = data.color || def.defaultColor;
  const iconName = data.customIcon || def.icon;
  const typeLabel = data.customTypeLabel || def.label;
  const preset = getColorPreset(color);
  const isDimmed = Boolean(data._dimmed);
  const isSearchMatch = Boolean(data._searchMatch);

  return (
    <div
      className={`group relative w-[236px] rounded-xl bg-white dark:bg-slate-900 border transition-all ${
        selected
          ? 'border-blue-600 ring-2 ring-blue-500/25 shadow-md'
          : isSearchMatch
            ? 'border-amber-500 ring-2 ring-amber-400/30 shadow-md'
            : 'border-slate-200 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600'
      } ${isDimmed ? 'opacity-35' : 'opacity-100'}`}
    >
      {/* Top accent bar */}
      <div
        className="h-1.5 w-full rounded-t-[11px]"
        style={{ backgroundColor: color }}
      />

      {/* Handles (all type="source" with ConnectionMode.Loose so dragging from any side points arrow toward the target node) */}
      <Handle
        type="source"
        position={Position.Top}
        id="top"
        className="!-top-1.5"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        className="!-left-1.5"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="!-bottom-1.5"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!-right-1.5"
      />

      <div className="p-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: preset.lightBg,
              borderColor: preset.border,
              color: color,
            }}
          >
            <NodeIcon name={iconName} className="w-4 h-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate">
                {typeLabel}
              </span>
              {data.notes && (
                <StickyNote
                  className="w-3 h-3 text-amber-500 shrink-0"
                  title="Has notes"
                />
              )}
            </div>
            {editingTitle ? (
              <input
                ref={inputRef}
                type="text"
                autoFocus
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onBlur={() => {
                  setEditingTitle(false);
                  if (draftTitle.trim() && draftTitle.trim() !== data.title) {
                    updateNodeData(id, { title: draftTitle.trim() });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  } else if (e.key === 'Escape') {
                    setEditingTitle(false);
                  }
                }}
                className="nodrag nopan w-full text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-blue-500 rounded px-1 py-0.5 text-slate-900 dark:text-slate-100 outline-none"
              />
            ) : (
              <h4
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setDraftTitle(data.title || def.defaultTitle);
                  setEditingTitle(true);
                }}
                title="Double-click to rename"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate leading-snug cursor-text"
              >
                {data.title || def.defaultTitle}
              </h4>
            )}
          </div>
        </div>

        {data.url && (
          <div className="mt-2 px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
            {data.url}
          </div>
        )}

        {data.description && (
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {data.description}
          </p>
        )}
      </div>
    </div>
  );
}

export const PageNode = memo(PageNodeComponent);

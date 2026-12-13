import React, { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { GitBranch, StickyNote } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';

function DecisionNodeComponent({ id, data, selected }) {
  const updateNodeData = useEditorStore((s) => s.updateNodeData);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');

  const color = data.color || '#D97706';
  const isDimmed = Boolean(data._dimmed);
  const isSearchMatch = Boolean(data._searchMatch);

  return (
    <div
      className={`relative w-[200px] rounded-xl bg-white dark:bg-slate-900 border-2 transition-all ${
        selected
          ? 'border-blue-600 ring-2 ring-blue-500/25 shadow-md'
          : isSearchMatch
            ? 'border-amber-500 ring-2 ring-amber-400/30 shadow-md'
            : 'shadow-xs hover:shadow-md'
      } ${isDimmed ? 'opacity-35' : 'opacity-100'}`}
      style={
        selected || isSearchMatch
          ? undefined
          : { borderColor: color }
      }
    >
      {/* Top Handle (type="source" with ConnectionMode.Loose so dragging from any side points arrow toward target) */}
      <Handle
        type="source"
        position={Position.Top}
        id="top"
        className="!-top-1.5"
      />

      <div className="p-3 text-center">
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <GitBranch className="w-3.5 h-3.5" style={{ color }} />
          <span
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color }}
          >
            Decision
          </span>
          {data.notes && (
            <StickyNote className="w-3 h-3 text-amber-500" title="Has notes" />
          )}
        </div>

        {editingTitle ? (
          <input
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
            className="nodrag nopan w-full text-sm font-semibold text-center bg-slate-50 dark:bg-slate-800 border border-blue-500 rounded px-1 py-0.5 text-slate-900 dark:text-slate-100 outline-none"
          />
        ) : (
          <h4
            onDoubleClick={(e) => {
              e.stopPropagation();
              setDraftTitle(data.title || 'Decision?');
              setEditingTitle(true);
            }}
            title="Double-click to rename"
            className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate cursor-text"
          >
            {data.title || 'Decision?'}
          </h4>
        )}

        {data.description && (
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
            {data.description}
          </p>
        )}

        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-semibold px-2">
          <span className="text-emerald-600 dark:text-emerald-400">
            Yes / Pass
          </span>
          <span className="text-rose-600 dark:text-rose-400">
            No / Fail
          </span>
        </div>
      </div>

      {/* Multiple named outgoing handles */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        style={{ left: '25%', backgroundColor: '#059669' }}
        className="!-bottom-1.5"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        style={{ left: '75%', backgroundColor: '#E11D48' }}
        className="!-bottom-1.5"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="alt"
        style={{ backgroundColor: color }}
        className="!-right-1.5"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        style={{ backgroundColor: color }}
        className="!-left-1.5"
      />
    </div>
  );
}

export const DecisionNode = memo(DecisionNodeComponent);

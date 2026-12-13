import React, { memo, useEffect, useRef, useState } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
} from '@xyflow/react';
import { useEditorStore } from '../../store/editorStore';

function FlowEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  style,
}) {
  const updateEdgeData = useEditorStore((s) => s.updateEdgeData);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data?.label || '');
  const inputRef = useRef(null);

  useEffect(() => {
    setDraft(data?.label || '');
  }, [data?.label]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const edgeStyle = data?.edgeStyle || 'smoothstep';
  const color = selected ? '#2563EB' : data?.color || '#64748B';
  const isDimmed = Boolean(data?._dimmed);

  const pathParams = {
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  };

  let edgePath = '';
  let labelX = 0;
  let labelY = 0;

  if (edgeStyle === 'bezier') {
    [edgePath, labelX, labelY] = getBezierPath(pathParams);
  } else if (edgeStyle === 'straight') {
    [edgePath, labelX, labelY] = getStraightPath(pathParams);
  } else {
    [edgePath, labelX, labelY] = getSmoothStepPath({
      ...pathParams,
      borderRadius: 12,
    });
  }

  const commitLabel = () => {
    setEditing(false);
    if (draft.trim() !== (data?.label || '')) {
      updateEdgeData(id, { label: draft.trim() });
    }
  };

  const markerId = `arrow-${id}`;

  return (
    <>
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={color} />
        </marker>
      </defs>

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={`url(#${markerId})`}
        style={{
          ...style,
          stroke: color,
          strokeWidth: selected ? 2.5 : 1.75,
          opacity: isDimmed ? 0.25 : 1,
          transition: 'stroke 0.15s ease, opacity 0.15s ease',
        }}
      />

      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className={`nodrag nopan ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
        >
          {editing ? (
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitLabel}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitLabel();
                } else if (e.key === 'Escape') {
                  setDraft(data?.label || '');
                  setEditing(false);
                }
              }}
              placeholder="Edge label..."
              className="px-2 py-0.5 text-[11px] font-medium rounded-md border border-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-md outline-none min-w-[80px] text-center"
            />
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
              title="Click to edit label"
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-all ${
                data?.label
                  ? 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 shadow-2xs hover:border-blue-400'
                  : selected
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                    : 'opacity-0 hover:opacity-100 bg-white/90 dark:bg-slate-900/90 text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
              style={
                data?.label && !selected
                  ? { borderColor: `${color}55`, color }
                  : undefined
              }
            >
              {data?.label || '+ Label'}
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const FlowEdge = memo(FlowEdgeComponent);

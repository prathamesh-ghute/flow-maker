import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useReactFlow,
} from '@xyflow/react';
import {
  AlertTriangle,
  ArrowLeft,
  Copy,
  Crosshair,
  FileText,
  GitBranch,
  Hand,
  Layers,
  Loader2,
  MousePointer2,
  PanelTop,
  Server,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { NodeIcon } from '../components/common/NodeIcon';
import { NODE_DEFINITIONS } from '../constants/nodeTypes';
import { CustomNodeDialog } from '../components/dialogs/CustomNodeDialog';
import { PromptDialog } from '../components/common/PromptDialog';
import { FlowEdge } from '../components/edges/FlowEdge';
import { DecisionNode } from '../components/nodes/DecisionNode';
import { PageNode } from '../components/nodes/PageNode';
import { NodeLibrarySidebar } from '../components/panels/NodeLibrarySidebar';
import { PropertiesPanel } from '../components/panels/PropertiesPanel';
import { EditorToolbar } from '../components/toolbar/EditorToolbar';
import { useAutoSave } from '../hooks/useAutoSave';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useEditorStore } from '../store/editorStore';
import { useProjectStore } from '../store/projectStore';
import { useSettingsStore } from '../store/settingsStore';
import { getAutoLayoutedElements } from '../utils/autoLayout';
import { exportDiagramToPDF } from '../utils/exportPDF';
import { exportDiagramToPNG } from '../utils/exportPNG';
import { exportDiagramToSVG } from '../utils/exportSVG';
import { exportProjectJSON } from '../utils/importProject';

const nodeTypes = {
  pageNode: PageNode,
  decisionNode: DecisionNode,
};

const edgeTypes = {
  flowEdge: FlowEdge,
};

function EditorCanvas() {
  const { projectId } = useParams();
  const wrapperRef = useRef(null);
  const {
    screenToFlowPosition,
    zoomIn,
    zoomOut,
    fitView,
    setCenter,
    setViewport: rfSetViewport,
  } = useReactFlow();

  const loading = useEditorStore((s) => s.loading);
  const loadError = useEditorStore((s) => s.loadError);
  const loadProject = useEditorStore((s) => s.loadProject);
  const resetEditor = useEditorStore((s) => s.resetEditor);
  const projectName = useEditorStore((s) => s.projectName);
  const projectDescription = useEditorStore((s) => s.projectDescription);
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const storedViewport = useEditorStore((s) => s.viewport);
  const onNodesChange = useEditorStore((s) => s.onNodesChange);
  const onEdgesChange = useEditorStore((s) => s.onEdgesChange);
  const onConnect = useEditorStore((s) => s.onConnect);
  const onReconnect = useEditorStore((s) => s.onReconnect);
  const addNode = useEditorStore((s) => s.addNode);
  const addConnectedNode = useEditorStore((s) => s.addConnectedNode);
  const deleteNodes = useEditorStore((s) => s.deleteNodes);
  const setNodesAndEdges = useEditorStore((s) => s.setNodesAndEdges);
  const setViewport = useEditorStore((s) => s.setViewport);
  const searchQuery = useEditorStore((s) => s.searchQuery);
  const highlightConnections = useEditorStore((s) => s.highlightConnections);

  const saveCustomTemplate = useProjectStore((s) => s.saveCustomTemplate);
  const saveCustomNode = useProjectStore((s) => s.saveCustomNode);
  const theme = useSettingsStore((s) => s.theme);
  const editorSettings = useSettingsStore((s) => s.editorSettings);

  const [leftCollapsed, setLeftCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [rightCollapsed, setRightCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [customNodeDialogOpen, setCustomNodeDialogOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [quickAddMenu, setQuickAddMenu] = useState(null);
  const [interactionMode, setInteractionMode] = useState('select'); // 'select' | 'pan'
  const addOffsetRef = useRef(0);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  }, []);

  useAutoSave();
  useKeyboardShortcuts({
    onShowSavedToast: () => showToast('Project saved locally', 'success'),
  });

  useEffect(() => {
    let mounted = true;
    loadProject(projectId).then((proj) => {
      if (mounted && proj?.viewport) {
        requestAnimationFrame(() => {
          rfSetViewport(proj.viewport, { duration: 0 });
        });
      }
    });
    return () => {
      mounted = false;
      useEditorStore.getState().saveNow();
      resetEditor();
    };
  }, [projectId, loadProject, resetEditor, rfSetViewport]);

  // Compute display nodes/edges with search & connection highlighting
  const { displayNodes, displayEdges } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedIds = new Set(
      nodes.filter((n) => n.selected).map((n) => n.id)
    );

    let connectedNodeIds = null;
    let connectedEdgeIds = null;

    if (highlightConnections && selectedIds.size > 0) {
      connectedNodeIds = new Set(selectedIds);
      connectedEdgeIds = new Set();
      edges.forEach((e) => {
        if (selectedIds.has(e.source) || selectedIds.has(e.target)) {
          connectedEdgeIds.add(e.id);
          connectedNodeIds.add(e.source);
          connectedNodeIds.add(e.target);
        }
      });
    }

    const dNodes = nodes.map((n) => {
      const matchesSearch =
        q &&
        ((n.data?.title || '').toLowerCase().includes(q) ||
          (n.data?.url || '').toLowerCase().includes(q));

      let dimmed = false;
      if (q) {
        dimmed = !matchesSearch;
      } else if (connectedNodeIds) {
        dimmed = !connectedNodeIds.has(n.id);
      }

      if (!dimmed && !matchesSearch) return n;
      return {
        ...n,
        data: {
          ...n.data,
          _dimmed: dimmed,
          _searchMatch: Boolean(matchesSearch),
        },
      };
    });

    const dEdges = edges.map((e) => {
      const dimmed = connectedEdgeIds ? !connectedEdgeIds.has(e.id) : false;
      if (!dimmed) return e;
      return {
        ...e,
        data: {
          ...e.data,
          _dimmed: true,
        },
      };
    });

    return { displayNodes: dNodes, displayEdges: dEdges };
  }, [nodes, edges, searchQuery, highlightConnections]);

  const handleAddNodeClick = useCallback(
    (nodeKind, overrides = {}) => {
      const bounds = wrapperRef.current?.getBoundingClientRect();
      const step = addOffsetRef.current % 6;
      addOffsetRef.current += 1;
      const offsetX = (step - 2) * 44;
      const offsetY = (step - 2) * 34;

      const centerPos = bounds
        ? screenToFlowPosition({
            x: bounds.left + bounds.width / 2 + offsetX,
            y: bounds.top + bounds.height / 2 + offsetY,
          })
        : { x: 250 + offsetX, y: 150 + offsetY };
      addNode(
        nodeKind,
        {
          x: Math.round(centerPos.x - 110),
          y: Math.round(centerPos.y - 50),
        },
        overrides
      );
    },
    [addNode, screenToFlowPosition]
  );

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      const customPayload = event.dataTransfer.getData(
        'application/flowmap-custom-node'
      );
      const nodeKind = event.dataTransfer.getData('application/flowmap-node');
      if (!customPayload && !nodeKind) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      if (customPayload) {
        try {
          const overrides = JSON.parse(customPayload);
          addNode(
            'custom',
            {
              x: Math.round(position.x - 110),
              y: Math.round(position.y - 45),
            },
            overrides
          );
          return;
        } catch {
          // ignore malformed drag payload
        }
      }

      addNode(nodeKind, {
        x: Math.round(position.x - 110),
        y: Math.round(position.y - 45),
      });
    },
    [addNode, screenToFlowPosition]
  );

  const handleCenterNode = useCallback(
    (node) => {
      if (!node) return;
      const w = node.measured?.width || 236;
      const h = node.measured?.height || 100;
      setCenter(node.position.x + w / 2, node.position.y + h / 2, {
        zoom: 1.1,
        duration: 350,
      });
    },
    [setCenter]
  );

  const handleJumpToMatch = useCallback(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const match = nodes.find(
      (n) =>
        (n.data?.title || '').toLowerCase().includes(q) ||
        (n.data?.url || '').toLowerCase().includes(q)
    );
    if (match) {
      handleCenterNode(match);
    } else {
      showToast('No matching page found', 'error');
    }
  }, [searchQuery, nodes, handleCenterNode, showToast]);

  const handleAutoLayout = useCallback(
    (direction) => {
      const { nodes: layoutedNodes, edges: layoutedEdges } =
        getAutoLayoutedElements(nodes, edges, direction);
      setNodesAndEdges(layoutedNodes, layoutedEdges, true);
      requestAnimationFrame(() => {
        fitView({ padding: 0.18, duration: 350 });
      });
    },
    [nodes, edges, setNodesAndEdges, fitView]
  );

  const handleExportPNG = async () => {
    setExporting(true);
    try {
      await exportDiagramToPNG({
        nodes,
        projectName,
        isDark: theme === 'dark',
      });
      showToast('Exported PNG image', 'success');
    } catch (err) {
      showToast(err.message || 'PNG export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleExportSVG = async () => {
    setExporting(true);
    try {
      await exportDiagramToSVG({
        nodes,
        projectName,
        isDark: theme === 'dark',
      });
      showToast('Exported SVG vector', 'success');
    } catch (err) {
      showToast(err.message || 'SVG export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      await exportDiagramToPDF({
        nodes,
        projectName,
        isDark: theme === 'dark',
      });
      showToast('Exported PDF document', 'success');
    } catch (err) {
      showToast(err.message || 'PDF export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleExportJSON = () => {
    exportProjectJSON({
      name: projectName,
      description: projectDescription,
      nodes,
      edges,
      viewport: storedViewport,
    });
    showToast('Exported project JSON', 'success');
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleNodeContextMenu = useCallback((event, node) => {
    event.preventDefault();
    setQuickAddMenu(null);
    setContextMenu({
      node,
      x: event.clientX,
      y: event.clientY,
    });
  }, []);

  const handleConnectEnd = useCallback(
    (event, connectionState) => {
      if (connectionState?.isValid || !connectionState?.fromNode) return;
      const clientX =
        'changedTouches' in event
          ? event.changedTouches[0]?.clientX
          : event.clientX;
      const clientY =
        'changedTouches' in event
          ? event.changedTouches[0]?.clientY
          : event.clientY;
      if (clientX == null || clientY == null) return;

      const sourceHandle = connectionState.fromHandle?.id || 'bottom';
      const targetHandle =
        sourceHandle === 'right'
          ? 'left'
          : sourceHandle === 'left'
            ? 'right'
            : sourceHandle === 'top'
              ? 'bottom'
              : 'top';

      const flowPos = screenToFlowPosition({ x: clientX, y: clientY });
      setQuickAddMenu({
        x: clientX,
        y: clientY,
        flowPos: {
          x: Math.round(flowPos.x - 110),
          y: Math.round(flowPos.y - 45),
        },
        sourceNodeId: connectionState.fromNode.id,
        sourceHandle,
        targetHandle,
      });
    },
    [screenToFlowPosition]
  );

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
        <Loader2 className="w-7 h-7 animate-spin text-blue-600 mb-3" />
        <p className="text-sm font-medium">Loading architecture canvas...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
        <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Unable to open project
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md">
          {loadError}
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <EditorToolbar
        onZoomIn={() => zoomIn({ duration: 200 })}
        onZoomOut={() => zoomOut({ duration: 200 })}
        onFitView={() => fitView({ padding: 0.18, duration: 300 })}
        onAutoLayout={handleAutoLayout}
        onExportPNG={handleExportPNG}
        onExportSVG={handleExportSVG}
        onExportPDF={handleExportPDF}
        onExportJSON={handleExportJSON}
        onSaveAsTemplate={() => setTemplateDialogOpen(true)}
        onJumpToMatch={handleJumpToMatch}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        exporting={exporting}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Mobile Drawer Backdrop */}
        {(!leftCollapsed || !rightCollapsed) && (
          <div
            className="md:hidden absolute inset-0 z-30 bg-slate-950/35 backdrop-blur-[1px]"
            onClick={() => {
              setLeftCollapsed(true);
              setRightCollapsed(true);
            }}
          />
        )}

        <NodeLibrarySidebar
          collapsed={leftCollapsed}
          onToggleCollapse={() => setLeftCollapsed((v) => !v)}
          onAddNode={handleAddNodeClick}
          onOpenCustomNodeDialog={() => setCustomNodeDialogOpen(true)}
        />

        {/* Center Canvas */}
        <div
          ref={wrapperRef}
          className="flex-1 relative h-full min-w-0"
          onClick={() => {
            if (contextMenu) setContextMenu(null);
            if (quickAddMenu) setQuickAddMenu(null);
          }}
        >
          <ReactFlow
            nodes={displayNodes}
            edges={displayEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onConnectEnd={handleConnectEnd}
            onReconnect={onReconnect}
            edgesReconnectable
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onNodeContextMenu={handleNodeContextMenu}
            onMoveEnd={(_, vp) => setViewport(vp)}
            connectionMode={ConnectionMode.Loose}
            connectionRadius={28}
            connectionLineType={ConnectionLineType.SmoothStep}
            connectionLineStyle={{ stroke: '#2563EB', strokeWidth: 2 }}
            elevateNodesOnSelect
            elevateEdgesOnSelect
            snapToGrid={editorSettings.snapToGrid}
            snapGrid={[16, 16]}
            selectionOnDrag={interactionMode === 'select'}
            selectionMode={SelectionMode.Partial}
            panOnDrag={interactionMode === 'pan' ? true : [1, 2]}
            panActivationKeyCode="Space"
            deleteKeyCode={null}
            minZoom={0.15}
            maxZoom={2.5}
            fitView={!storedViewport || (storedViewport.x === 0 && storedViewport.y === 0 && storedViewport.zoom === 1)}
            colorMode={theme === 'dark' ? 'dark' : 'light'}
            style={{
              backgroundColor: theme === 'dark' ? '#020617' : '#F8FAFC',
            }}
            proOptions={{ hideAttribution: true }}
            className="bg-slate-50 dark:bg-slate-950"
          >
            {editorSettings.showGrid && (
              <Background
                variant={BackgroundVariant.Dots}
                gap={20}
                size={1.2}
                color={theme === 'dark' ? '#334155' : '#CBD5E1'}
              />
            )}

            {editorSettings.showMiniMap && (
              <MiniMap
                pannable
                zoomable
                nodeColor={(n) => n.data?.color || '#2563EB'}
                maskColor={
                  theme === 'dark'
                    ? 'rgba(15, 23, 42, 0.7)'
                    : 'rgba(248, 250, 252, 0.7)'
                }
                className="!bg-white dark:!bg-slate-900"
              />
            )}
          </ReactFlow>

          {/* Node Context Menu */}
          {contextMenu && (
            <div
              style={{
                position: 'fixed',
                top: Math.min(contextMenu.y, window.innerHeight - 160),
                left: Math.min(contextMenu.x, window.innerWidth - 190),
              }}
              className="z-50 w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-1"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  const n = contextMenu.node;
                  addNode(n.data?.nodeKind || 'normal', {
                    x: n.position.x + 40,
                    y: n.position.y + 40,
                  }, {
                    title: `${n.data?.title || 'Node'} (Copy)`,
                    url: n.data?.url,
                    description: n.data?.description,
                    color: n.data?.color,
                    notes: n.data?.notes,
                  });
                  setContextMenu(null);
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate Node
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCenterNode(contextMenu.node);
                  setContextMenu(null);
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Crosshair className="w-3.5 h-3.5" />
                Center on Node
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                type="button"
                onClick={() => {
                  deleteNodes([contextMenu.node.id]);
                  setContextMenu(null);
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Node
              </button>
            </div>
          )}

          {/* Quick-Add Connected Node Menu (on dragging wire to empty space) */}
          {quickAddMenu && (
            <div
              style={{
                position: 'fixed',
                top: Math.min(quickAddMenu.y, window.innerHeight - 280),
                left: Math.min(quickAddMenu.x, window.innerWidth - 220),
              }}
              className="z-50 w-52 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Add Connected Node
              </div>
              <div className="max-h-56 overflow-y-auto py-0.5">
                {NODE_DEFINITIONS.filter((d) =>
                  [
                    'normal',
                    'login',
                    'dashboard',
                    'decision',
                    'modal',
                    'api',
                    'product',
                    'checkout',
                    'custom',
                  ].includes(d.type)
                ).map((def) => (
                  <button
                    key={def.type}
                    type="button"
                    onClick={() => {
                      addConnectedNode({
                        sourceNodeId: quickAddMenu.sourceNodeId,
                        sourceHandle: quickAddMenu.sourceHandle,
                        targetHandle: quickAddMenu.targetHandle,
                        nodeKind: def.type,
                        position: quickAddMenu.flowPos,
                      });
                      setQuickAddMenu(null);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <NodeIcon
                      name={def.icon}
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: def.defaultColor }}
                    />
                    <span className="truncate">{def.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Floating Bottom Quick-Action Dock */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-1rem)] overflow-x-auto flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-lg">
            <button
              type="button"
              onClick={() => {
                setRightCollapsed(true);
                setLeftCollapsed((v) => !v);
              }}
              title="Toggle Node Library"
              className={`md:hidden p-1.5 rounded-lg transition-colors shrink-0 ${
                !leftCollapsed
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftCollapsed(true);
                setRightCollapsed((v) => !v);
              }}
              title="Toggle Properties Inspector"
              className={`md:hidden p-1.5 rounded-lg transition-colors shrink-0 ${
                !rightCollapsed
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            <div className="md:hidden h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setInteractionMode('select')}
              title="Select & Drag Box"
              className={`p-1.5 rounded-lg transition-colors ${
                interactionMode === 'select'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <MousePointer2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setInteractionMode('pan')}
              title="Pan Canvas (or hold Space)"
              className={`p-1.5 rounded-lg transition-colors ${
                interactionMode === 'pan'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Hand className="w-4 h-4" />
            </button>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

            <button
              type="button"
              onClick={() => handleAddNodeClick('normal')}
              title="Quick Add Page"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Page</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddNodeClick('decision')}
              title="Quick Add Decision"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <GitBranch className="w-3.5 h-3.5 text-amber-600" />
              <span>Decision</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddNodeClick('modal')}
              title="Quick Add Modal"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <PanelTop className="w-3.5 h-3.5 text-violet-600" />
              <span>Modal</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddNodeClick('api')}
              title="Quick Add API"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <Server className="w-3.5 h-3.5 text-indigo-600" />
              <span>API</span>
            </button>
            <button
              type="button"
              onClick={() => setCustomNodeDialogOpen(true)}
              title="Create Custom Node"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Custom</span>
            </button>
          </div>

          {/* Toast */}
          {toast && (
            <div
              className={`absolute bottom-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-lg shadow-lg text-xs font-medium border ${
                toast.type === 'error'
                  ? 'bg-rose-600 text-white border-rose-700'
                  : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700'
              }`}
            >
              {toast.message}
            </div>
          )}
        </div>

        <PropertiesPanel
          collapsed={rightCollapsed}
          onToggleCollapse={() => setRightCollapsed((v) => !v)}
          onCenterNode={handleCenterNode}
        />
      </div>

      <PromptDialog
        open={templateDialogOpen}
        title="Save as Custom Template"
        description="Save this diagram structure as a reusable template in your local library."
        initialName={projectName}
        initialDescription={projectDescription}
        showDescriptionField
        confirmLabel="Save Template"
        onConfirm={async ({ name, description }) => {
          await saveCustomTemplate({ name, description, nodes, edges });
          setTemplateDialogOpen(false);
          showToast('Saved as custom template', 'success');
        }}
        onCancel={() => setTemplateDialogOpen(false)}
      />

      <CustomNodeDialog
        open={customNodeDialogOpen}
        onConfirm={async ({
          title,
          typeLabel,
          url,
          description,
          icon,
          color,
          saveToLibrary,
        }) => {
          handleAddNodeClick('custom', {
            title,
            url,
            description,
            color,
            customIcon: icon,
            customTypeLabel: typeLabel,
          });
          if (saveToLibrary) {
            await saveCustomNode({
              label: title,
              badgeLabel: typeLabel,
              icon,
              defaultUrl: url,
              description,
              defaultColor: color,
            });
            showToast('Custom node added & saved to library', 'success');
          } else {
            showToast('Custom node added to canvas', 'success');
          }
          setCustomNodeDialogOpen(false);
        }}
        onCancel={() => setCustomNodeDialogOpen(false)}
      />
    </div>
  );
}

export default function Editor() {
  return (
    <ReactFlowProvider>
      <EditorCanvas />
    </ReactFlowProvider>
  );
}

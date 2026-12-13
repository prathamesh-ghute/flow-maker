import { create } from 'zustand';
import { getNodeDefinition } from '../constants/nodeTypes';
import { projectRepository } from '../database/projectRepository';
import { useSettingsStore } from './settingsStore';

const MAX_HISTORY = 50;

function createUniqueId(prefix = 'node') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function cloneSnapshot(nodes, edges) {
  return {
    nodes: JSON.parse(JSON.stringify(nodes)),
    edges: JSON.parse(JSON.stringify(edges)),
  };
}

function getDecisionHandleLabel(sourceHandle) {
  switch (sourceHandle) {
    case 'yes':
      return 'Yes';
    case 'no':
      return 'No';
    case 'success':
      return 'Success';
    case 'failure':
      return 'Failure';
    default:
      return '';
  }
}

export const useEditorStore = create((set, get) => ({
  projectId: null,
  projectName: '',
  projectDescription: '',
  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  loading: false,
  loadError: null,
  saveStatus: 'saved', // 'saved' | 'saving' | 'unsaved' | 'error'
  saveError: null,
  lastSavedAt: null,
  isDirty: false,

  historyPast: [],
  historyFuture: [],
  clipboard: { nodes: [], edges: [] },

  searchQuery: '',
  highlightConnections: true,

  loadProject: async (id) => {
    set({
      loading: true,
      loadError: null,
      projectId: id,
      historyPast: [],
      historyFuture: [],
      isDirty: false,
      saveStatus: 'saved',
      saveError: null,
    });
    try {
      const project = await projectRepository.getProjectById(id);
      if (!project) {
        set({
          loading: false,
          loadError: 'Project not found. It may have been deleted.',
        });
        return null;
      }
      set({
        projectId: project.id,
        projectName: project.name,
        projectDescription: project.description || '',
        nodes: project.nodes || [],
        edges: project.edges || [],
        viewport: project.viewport || { x: 0, y: 0, zoom: 1 },
        loading: false,
        loadError: null,
        lastSavedAt: project.updatedAt || Date.now(),
        isDirty: false,
        saveStatus: 'saved',
      });
      return project;
    } catch (err) {
      console.error('Failed to load project:', err);
      set({
        loading: false,
        loadError: err.message || 'Failed to read project from local database.',
      });
      return null;
    }
  },

  resetEditor: () => {
    set({
      projectId: null,
      projectName: '',
      projectDescription: '',
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
      loading: false,
      loadError: null,
      historyPast: [],
      historyFuture: [],
      isDirty: false,
      saveStatus: 'saved',
      saveError: null,
      searchQuery: '',
    });
  },

  pushSnapshot: () => {
    const { nodes, edges, historyPast } = get();
    const snapshot = cloneSnapshot(nodes, edges);
    const nextPast = [...historyPast, snapshot].slice(-MAX_HISTORY);
    set({ historyPast: nextPast, historyFuture: [] });
  },

  setProjectMeta: ({ name, description }) => {
    set((state) => ({
      projectName: name !== undefined ? name : state.projectName,
      projectDescription:
        description !== undefined ? description : state.projectDescription,
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  onNodesChange: (changes) => {
    const list = typeof changes.toArray === 'function' ? changes.toArray() : changes;
    const hasRemove = list.some((c) => c.type === 'remove');
    const hasPositionEnd = list.some(
      (c) => c.type === 'position' && c.dragging === false
    );
    if (hasRemove) {
      get().pushSnapshot();
    }
    const nextNodes =
      typeof changes.applyTo === 'function'
        ? changes.applyTo(get().nodes)
        : get().nodes;
    const isContentChange = list.some(
      (c) => c.type !== 'select' && c.type !== 'dimensions'
    );
    set({
      nodes: nextNodes,
      ...(isContentChange || hasPositionEnd
        ? { isDirty: true, saveStatus: 'unsaved' }
        : {}),
    });
  },

  onEdgesChange: (changes) => {
    const list = typeof changes.toArray === 'function' ? changes.toArray() : changes;
    const hasRemove = list.some((c) => c.type === 'remove');
    if (hasRemove) {
      get().pushSnapshot();
    }
    const nextEdges =
      typeof changes.applyTo === 'function'
        ? changes.applyTo(get().edges)
        : get().edges;
    const isContentChange = list.some((c) => c.type !== 'select');
    set({
      edges: nextEdges,
      ...(isContentChange ? { isDirty: true, saveStatus: 'unsaved' } : {}),
    });
  },

  onConnect: (connection) => {
    if (!connection.source || !connection.target) return;
    if (connection.source === connection.target) return;
    const { edges } = get();
    const duplicate = edges.some(
      (e) =>
        e.source === connection.source &&
        e.target === connection.target &&
        (e.sourceHandle || null) === (connection.sourceHandle || null) &&
        (e.targetHandle || null) === (connection.targetHandle || null)
    );
    if (duplicate) return;

    get().pushSnapshot();
    const editorSettings = useSettingsStore.getState().editorSettings;
    const defaultLabel = getDecisionHandleLabel(connection.sourceHandle);
    const labelColor =
      connection.sourceHandle === 'yes' || connection.sourceHandle === 'success'
        ? '#059669'
        : connection.sourceHandle === 'no' ||
            connection.sourceHandle === 'failure'
          ? '#E11D48'
          : '#64748B';

    const newEdge = {
      id: createUniqueId('edge'),
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle || null,
      targetHandle: connection.targetHandle || null,
      type: 'flowEdge',
      animated: Boolean(editorSettings?.animatedEdges),
      data: {
        label: defaultLabel,
        edgeStyle: editorSettings?.defaultEdgeStyle || 'smoothstep',
        color: labelColor,
      },
    };

    set({
      edges: [...edges, newEdge],
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  onReconnect: (oldEdge, newConnection) => {
    if (!newConnection.source || !newConnection.target) return;
    if (newConnection.source === newConnection.target) return;
    get().pushSnapshot();
    set({
      edges: get().edges.map((e) =>
        e.id === oldEdge.id
          ? {
              ...e,
              source: newConnection.source,
              target: newConnection.target,
              sourceHandle: newConnection.sourceHandle || null,
              targetHandle: newConnection.targetHandle || null,
            }
          : e
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  addConnectedNode: ({
    sourceNodeId,
    sourceHandle,
    targetHandle = 'top',
    nodeKind = 'normal',
    position = { x: 250, y: 150 },
    overrides = {},
  }) => {
    const def = getNodeDefinition(nodeKind);
    get().pushSnapshot();

    const id = createUniqueId('node');
    const rfType = nodeKind === 'decision' ? 'decisionNode' : 'pageNode';

    const existingNodes = get().nodes.map((n) => ({ ...n, selected: false }));
    const newNode = {
      id,
      type: rfType,
      position,
      selected: true,
      data: {
        nodeKind: def.type,
        title: overrides.title || def.defaultTitle,
        url: overrides.url !== undefined ? overrides.url : def.defaultUrl,
        description:
          overrides.description !== undefined
            ? overrides.description
            : def.description,
        color: overrides.color || def.defaultColor,
        notes: overrides.notes || '',
        ...(overrides.customIcon ? { customIcon: overrides.customIcon } : {}),
        ...(overrides.customTypeLabel
          ? { customTypeLabel: overrides.customTypeLabel }
          : {}),
      },
    };

    const editorSettings = useSettingsStore.getState().editorSettings;
    const defaultLabel = getDecisionHandleLabel(sourceHandle);
    const labelColor =
      sourceHandle === 'yes' || sourceHandle === 'success'
        ? '#059669'
        : sourceHandle === 'no' || sourceHandle === 'failure'
          ? '#E11D48'
          : '#64748B';

    const newEdge = {
      id: createUniqueId('edge'),
      source: sourceNodeId,
      target: id,
      sourceHandle: sourceHandle || null,
      targetHandle,
      type: 'flowEdge',
      animated: Boolean(editorSettings?.animatedEdges),
      data: {
        label: defaultLabel,
        edgeStyle: editorSettings?.defaultEdgeStyle || 'smoothstep',
        color: labelColor,
      },
    };

    set({
      nodes: [...existingNodes, newNode],
      edges: [...get().edges, newEdge],
      isDirty: true,
      saveStatus: 'unsaved',
    });
    return newNode;
  },

  addNode: (nodeKind = 'normal', position = { x: 250, y: 150 }, overrides = {}) => {
    const def = getNodeDefinition(nodeKind);
    get().pushSnapshot();

    const id = createUniqueId('node');
    const rfType = nodeKind === 'decision' ? 'decisionNode' : 'pageNode';

    const existingNodes = get().nodes.map((n) => ({ ...n, selected: false }));
    const newNode = {
      id,
      type: rfType,
      position,
      selected: true,
      data: {
        nodeKind: def.type,
        title: overrides.title || def.defaultTitle,
        url: overrides.url !== undefined ? overrides.url : def.defaultUrl,
        description:
          overrides.description !== undefined
            ? overrides.description
            : def.description,
        color: overrides.color || def.defaultColor,
        notes: overrides.notes || '',
        ...(overrides.customIcon ? { customIcon: overrides.customIcon } : {}),
        ...(overrides.customTypeLabel
          ? { customTypeLabel: overrides.customTypeLabel }
          : {}),
      },
    };

    set({
      nodes: [...existingNodes, newNode],
      isDirty: true,
      saveStatus: 'unsaved',
    });
    return newNode;
  },

  updateNodeData: (nodeId, partialData) => {
    get().pushSnapshot();
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...partialData } }
          : node
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  changeNodeKind: (nodeId, newKind) => {
    const def = getNodeDefinition(newKind);
    get().pushSnapshot();
    set({
      nodes: get().nodes.map((node) => {
        if (node.id !== nodeId) return node;
        return {
          ...node,
          type: newKind === 'decision' ? 'decisionNode' : 'pageNode',
          data: {
            ...node.data,
            nodeKind: def.type,
          },
        };
      }),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  deleteNodes: (nodeIds) => {
    const idSet = new Set(nodeIds);
    if (idSet.size === 0) return;
    get().pushSnapshot();
    set({
      nodes: get().nodes.filter((n) => !idSet.has(n.id)),
      edges: get().edges.filter(
        (e) => !idSet.has(e.source) && !idSet.has(e.target)
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  updateEdgeData: (edgeId, partialData) => {
    get().pushSnapshot();
    set({
      edges: get().edges.map((edge) =>
        edge.id === edgeId
          ? {
              ...edge,
              ...(partialData.animated !== undefined
                ? { animated: partialData.animated }
                : {}),
              data: { ...edge.data, ...partialData },
            }
          : edge
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  deleteEdges: (edgeIds) => {
    const idSet = new Set(edgeIds);
    if (idSet.size === 0) return;
    get().pushSnapshot();
    set({
      edges: get().edges.filter((e) => !idSet.has(e.id)),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  deleteSelected: () => {
    const { nodes, edges } = get();
    const selectedNodeIds = nodes.filter((n) => n.selected).map((n) => n.id);
    const selectedEdgeIds = edges.filter((e) => e.selected).map((e) => e.id);
    if (selectedNodeIds.length === 0 && selectedEdgeIds.length === 0) return;

    get().pushSnapshot();
    const nodeSet = new Set(selectedNodeIds);
    const edgeSet = new Set(selectedEdgeIds);
    set({
      nodes: nodes.filter((n) => !nodeSet.has(n.id)),
      edges: edges.filter(
        (e) =>
          !edgeSet.has(e.id) && !nodeSet.has(e.source) && !nodeSet.has(e.target)
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  setNodesAndEdges: (nodes, edges, recordHistory = true) => {
    if (recordHistory) {
      get().pushSnapshot();
    }
    set({
      nodes,
      edges,
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  setViewport: (viewport) => {
    const current = get().viewport;
    if (
      current &&
      Math.abs(current.x - viewport.x) < 1 &&
      Math.abs(current.y - viewport.y) < 1 &&
      Math.abs(current.zoom - viewport.zoom) < 0.01
    ) {
      return;
    }
    set({
      viewport,
      isDirty: true,
    });
  },

  undo: () => {
    const { historyPast, historyFuture, nodes, edges } = get();
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const currentSnapshot = cloneSnapshot(nodes, edges);
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      historyPast: historyPast.slice(0, -1),
      historyFuture: [currentSnapshot, ...historyFuture].slice(0, MAX_HISTORY),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  redo: () => {
    const { historyPast, historyFuture, nodes, edges } = get();
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const currentSnapshot = cloneSnapshot(nodes, edges);
    set({
      nodes: next.nodes,
      edges: next.edges,
      historyPast: [...historyPast, currentSnapshot].slice(-MAX_HISTORY),
      historyFuture: historyFuture.slice(1),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  copySelected: () => {
    const { nodes, edges } = get();
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length === 0) return;
    const selectedIds = new Set(selectedNodes.map((n) => n.id));
    const internalEdges = edges.filter(
      (e) => selectedIds.has(e.source) && selectedIds.has(e.target)
    );
    set({
      clipboard: cloneSnapshot(selectedNodes, internalEdges),
    });
  },

  pasteClipboard: () => {
    const { clipboard, nodes, edges } = get();
    if (!clipboard.nodes || clipboard.nodes.length === 0) return;
    get().pushSnapshot();

    const idMap = new Map();
    const pastedNodes = clipboard.nodes.map((node) => {
      const newId = createUniqueId('node');
      idMap.set(node.id, newId);
      return {
        ...JSON.parse(JSON.stringify(node)),
        id: newId,
        selected: true,
        position: {
          x: node.position.x + 40,
          y: node.position.y + 40,
        },
      };
    });

    const pastedEdges = (clipboard.edges || []).map((edge) => ({
      ...JSON.parse(JSON.stringify(edge)),
      id: createUniqueId('edge'),
      source: idMap.get(edge.source),
      target: idMap.get(edge.target),
      selected: false,
    }));

    const clearedNodes = nodes.map((n) => ({ ...n, selected: false }));
    set({
      nodes: [...clearedNodes, ...pastedNodes],
      edges: [...edges, ...pastedEdges],
      clipboard: cloneSnapshot(pastedNodes, pastedEdges),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  duplicateSelected: () => {
    get().copySelected();
    get().pasteClipboard();
  },

  selectAll: () => {
    set({
      nodes: get().nodes.map((n) => ({ ...n, selected: true })),
    });
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setHighlightConnections: (highlightConnections) =>
    set({ highlightConnections }),

  saveNow: async () => {
    const {
      projectId,
      projectName,
      projectDescription,
      nodes,
      edges,
      viewport,
      isDirty,
    } = get();
    if (!projectId) return;
    if (!isDirty && get().saveStatus === 'saved') return;

    set({ saveStatus: 'saving', saveError: null });
    try {
      const cleanNodes = nodes.map(
        ({ selected: _selected, dragging: _dragging, ...rest }) => rest
      );
      const cleanEdges = edges.map(({ selected: _selected, ...rest }) => rest);
      await projectRepository.updateProject(projectId, {
        name: projectName,
        description: projectDescription,
        nodes: cleanNodes,
        edges: cleanEdges,
        viewport,
      });
      set({
        saveStatus: 'saved',
        isDirty: false,
        lastSavedAt: Date.now(),
        saveError: null,
      });
    } catch (err) {
      console.error('Autosave failed:', err);
      set({
        saveStatus: 'error',
        saveError: err.message || 'Failed to save changes to IndexedDB',
      });
    }
  },
}));

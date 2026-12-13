export function validateProjectImport(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure: expected a project object.');
  }

  const name =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim()
      : 'Imported Project';

  const description =
    typeof raw.description === 'string' ? raw.description : '';

  if (!Array.isArray(raw.nodes)) {
    throw new Error('Invalid project file: "nodes" must be an array.');
  }
  if (!Array.isArray(raw.edges)) {
    throw new Error('Invalid project file: "edges" must be an array.');
  }

  const seenNodeIds = new Set();
  const sanitizedNodes = [];

  for (let i = 0; i < raw.nodes.length; i++) {
    const n = raw.nodes[i];
    if (!n || typeof n !== 'object') continue;
    let id = typeof n.id === 'string' && n.id.trim() ? n.id.trim() : `node-${i}`;
    if (seenNodeIds.has(id)) {
      id = `${id}-${i}`;
    }
    seenNodeIds.add(id);

    const pos =
      n.position &&
      typeof n.position.x === 'number' &&
      typeof n.position.y === 'number'
        ? { x: n.position.x, y: n.position.y }
        : { x: (i % 5) * 260, y: Math.floor(i / 5) * 160 };

    const nodeKind = n.data?.nodeKind || 'normal';
    const type =
      n.type === 'decisionNode' || nodeKind === 'decision'
        ? 'decisionNode'
        : 'pageNode';

    sanitizedNodes.push({
      id,
      type,
      position: pos,
      data: {
        nodeKind,
        title: typeof n.data?.title === 'string' ? n.data.title : 'Untitled Node',
        url: typeof n.data?.url === 'string' ? n.data.url : '',
        description:
          typeof n.data?.description === 'string' ? n.data.description : '',
        color: typeof n.data?.color === 'string' ? n.data.color : '#2563EB',
        notes: typeof n.data?.notes === 'string' ? n.data.notes : '',
        ...(typeof n.data?.customIcon === 'string'
          ? { customIcon: n.data.customIcon }
          : {}),
        ...(typeof n.data?.customTypeLabel === 'string'
          ? { customTypeLabel: n.data.customTypeLabel }
          : {}),
      },
    });
  }

  const seenEdgeIds = new Set();
  const sanitizedEdges = [];

  for (let i = 0; i < raw.edges.length; i++) {
    const e = raw.edges[i];
    if (!e || typeof e !== 'object') continue;
    if (!seenNodeIds.has(e.source) || !seenNodeIds.has(e.target)) continue;

    let id = typeof e.id === 'string' && e.id.trim() ? e.id.trim() : `edge-${i}`;
    if (seenEdgeIds.has(id)) {
      id = `${id}-${i}`;
    }
    seenEdgeIds.add(id);

    sanitizedEdges.push({
      id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle || null,
      targetHandle: e.targetHandle || null,
      type: 'flowEdge',
      animated: Boolean(e.animated),
      data: {
        label: typeof e.data?.label === 'string' ? e.data.label : '',
        edgeStyle: e.data?.edgeStyle || 'smoothstep',
        color: typeof e.data?.color === 'string' ? e.data.color : '#64748B',
      },
    });
  }

  const viewport =
    raw.viewport &&
    typeof raw.viewport.x === 'number' &&
    typeof raw.viewport.y === 'number' &&
    typeof raw.viewport.zoom === 'number'
      ? raw.viewport
      : { x: 0, y: 0, zoom: 1 };

  return {
    name,
    description,
    nodes: sanitizedNodes,
    edges: sanitizedEdges,
    viewport,
  };
}

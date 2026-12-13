import dagre from '@dagrejs/dagre';

const DEFAULT_NODE_WIDTH = 240;
const DEFAULT_NODE_HEIGHT = 110;
const DECISION_NODE_SIZE = 150;

export function getAutoLayoutedElements(nodes, edges, direction = 'TB') {
  if (!nodes || nodes.length === 0) {
    return { nodes: [], edges: [] };
  }

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const isHorizontal = direction === 'LR' || direction === 'RL';

  dagreGraph.setGraph({
    rankdir: direction,
    nodesep: isHorizontal ? 70 : 60,
    ranksep: isHorizontal ? 100 : 90,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    const isDecision = node.type === 'decisionNode';
    const width =
      node.measured?.width ||
      (isDecision ? DECISION_NODE_SIZE : DEFAULT_NODE_WIDTH);
    const height =
      node.measured?.height ||
      (isDecision ? DECISION_NODE_SIZE : DEFAULT_NODE_HEIGHT);

    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    if (dagreGraph.hasNode(edge.source) && dagreGraph.hasNode(edge.target)) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (!nodeWithPosition) return node;

    const isDecision = node.type === 'decisionNode';
    const width =
      node.measured?.width ||
      (isDecision ? DECISION_NODE_SIZE : DEFAULT_NODE_WIDTH);
    const height =
      node.measured?.height ||
      (isDecision ? DECISION_NODE_SIZE : DEFAULT_NODE_HEIGHT);

    return {
      ...node,
      position: {
        x: Math.round(nodeWithPosition.x - width / 2),
        y: Math.round(nodeWithPosition.y - height / 2),
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}

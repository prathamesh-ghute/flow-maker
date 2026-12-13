import { getNodesBounds, getViewportForBounds } from '@xyflow/react';
import { toSvg } from 'html-to-image';

export async function exportDiagramToSVG({
  nodes,
  projectName = 'flowmap-diagram',
  isDark = false,
}) {
  if (!nodes || nodes.length === 0) {
    throw new Error('Cannot export an empty canvas. Add some nodes first.');
  }

  const viewportEl = document.querySelector('.react-flow__viewport');
  if (!viewportEl) {
    throw new Error('Canvas viewport element not found.');
  }

  const nodesBounds = getNodesBounds(nodes);
  const padding = 80;
  const width = Math.max(800, Math.ceil(nodesBounds.width + padding * 2));
  const height = Math.max(600, Math.ceil(nodesBounds.height + padding * 2));
  const viewport = getViewportForBounds(
    nodesBounds,
    width,
    height,
    0.2,
    2,
    0.08
  );

  const backgroundColor = isDark ? '#0F172A' : '#FFFFFF';

  const dataUrl = await toSvg(viewportEl, {
    backgroundColor,
    width,
    height,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
    },
  });

  const safeName = projectName.toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  const link = document.createElement('a');
  link.download = `${safeName}.svg`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

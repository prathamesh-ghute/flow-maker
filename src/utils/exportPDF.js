import { getNodesBounds, getViewportForBounds } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export async function exportDiagramToPDF({
  nodes,
  projectName = 'FlowMap Architecture',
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

  const dataUrl = await toPng(viewportEl, {
    backgroundColor,
    width,
    height,
    pixelRatio: 2,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
    },
  });

  const orientation = width >= height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 32;
  const headerHeight = 36;
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2 - headerHeight;

  const scaleToFit = Math.min(usableWidth / width, usableHeight / height);

  // If diagram is huge (would scale below 0.35x on a single page), tile across multiple pages
  if (scaleToFit < 0.35) {
    const tileScale = 0.55;
    const scaledTotalW = width * tileScale;
    const scaledTotalH = height * tileScale;
    const cols = Math.ceil(scaledTotalW / usableWidth);
    const rows = Math.ceil(scaledTotalH / usableHeight);

    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = dataUrl;
    });

    const sliceSrcW = usableWidth / tileScale;
    const sliceSrcH = usableHeight / tileScale;

    let pageIndex = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (pageIndex > 0) pdf.addPage();
        pageIndex++;

        pdf.setFontSize(13);
        pdf.setTextColor(15, 23, 42);
        pdf.text(
          `${projectName} (Page ${pageIndex} of ${cols * rows})`,
          margin,
          margin + 14
        );

        const canvas = document.createElement('canvas');
        const sx = c * sliceSrcW * 2;
        const sy = r * sliceSrcH * 2;
        const sw = Math.min(sliceSrcW * 2, img.width - sx);
        const sh = Math.min(sliceSrcH * 2, img.height - sy);

        if (sw <= 0 || sh <= 0) continue;

        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, sw, sh);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        const sliceUrl = canvas.toDataURL('image/png');
        pdf.addImage(
          sliceUrl,
          'PNG',
          margin,
          margin + headerHeight,
          (sw / 2) * tileScale,
          (sh / 2) * tileScale
        );
      }
    }
  } else {
    pdf.setFontSize(14);
    pdf.setTextColor(15, 23, 42);
    pdf.text(projectName, margin, margin + 14);

    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      `Exported from FlowMap • ${new Date().toLocaleDateString()}`,
      margin,
      margin + 28
    );

    const drawW = width * scaleToFit;
    const drawH = height * scaleToFit;
    const offsetX = margin + (usableWidth - drawW) / 2;
    const offsetY = margin + headerHeight + (usableHeight - drawH) / 2;

    pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, drawW, drawH);
  }

  const safeName = projectName.toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  pdf.save(`${safeName}.pdf`);
}

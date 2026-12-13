import { validateProjectImport } from './validation';

export function exportProjectJSON(project) {
  const payload = {
    app: 'FlowMap',
    version: 1,
    exportedAt: new Date().toISOString(),
    name: project.name || project.projectName || 'Untitled Architecture',
    description: project.description || project.projectDescription || '',
    nodes: (project.nodes || []).map(
      ({ selected: _selected, dragging: _dragging, ...rest }) => rest
    ),
    edges: (project.edges || []).map(({ selected: _selected, ...rest }) => rest),
    viewport: project.viewport || { x: 0, y: 0, zoom: 1 },
  };

  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const safeName = (payload.name || 'flowmap-project')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-');

  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.flowmap.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function parseProjectJSONFile(file) {
  if (!file) {
    throw new Error('No file selected.');
  }
  const text = await file.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON file. Could not parse file contents.');
  }
  return validateProjectImport(parsed);
}

import { db, DEFAULT_SETTINGS } from './db';

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const projectRepository = {
  async getAllProjects() {
    const projects = await db.projects.orderBy('updatedAt').reverse().toArray();
    return projects;
  },

  async getProjectById(id) {
    if (!id) return null;
    return await db.projects.get(id);
  },

  async createProject({
    name = 'Untitled Architecture',
    description = '',
    nodes = [],
    edges = [],
    viewport = { x: 0, y: 0, zoom: 1 },
  } = {}) {
    const now = Date.now();
    const project = {
      id: generateId(),
      name: name.trim() || 'Untitled Architecture',
      description: description || '',
      nodes,
      edges,
      viewport,
      createdAt: now,
      updatedAt: now,
    };
    await db.projects.add(project);
    return project;
  },

  async updateProject(id, updates) {
    if (!id) throw new Error('Project ID is required');
    const existing = await db.projects.get(id);
    if (!existing) throw new Error('Project not found');
    const updated = {
      ...existing,
      ...updates,
      id,
      updatedAt: Date.now(),
    };
    await db.projects.put(updated);
    return updated;
  },

  async renameProject(id, name) {
    return await this.updateProject(id, {
      name: name.trim() || 'Untitled Architecture',
    });
  },

  async duplicateProject(id) {
    const existing = await db.projects.get(id);
    if (!existing) throw new Error('Project not found');
    return await this.createProject({
      name: `${existing.name} (Copy)`,
      description: existing.description,
      nodes: JSON.parse(JSON.stringify(existing.nodes || [])),
      edges: JSON.parse(JSON.stringify(existing.edges || [])),
      viewport: { ...(existing.viewport || { x: 0, y: 0, zoom: 1 }) },
    });
  },

  async deleteProject(id) {
    await db.projects.delete(id);
  },

  async getSettings() {
    const stored = await db.settings.get('app-settings');
    if (!stored) {
      await db.settings.put(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      preferences: {
        ...DEFAULT_SETTINGS.preferences,
        ...(stored.preferences || {}),
      },
      editorSettings: {
        ...DEFAULT_SETTINGS.editorSettings,
        ...(stored.editorSettings || {}),
      },
    };
  },

  async saveSettings(newSettings) {
    const merged = {
      ...DEFAULT_SETTINGS,
      ...newSettings,
      id: 'app-settings',
    };
    await db.settings.put(merged);
    return merged;
  },

  async getCustomTemplates() {
    return await db.templates.orderBy('createdAt').reverse().toArray();
  },

  async saveCustomTemplate({ name, description, nodes, edges }) {
    const tpl = {
      id: `custom-tpl-${generateId()}`,
      name: name.trim() || 'Custom Template',
      category: 'Custom',
      description: description || 'User-created architecture template',
      nodes: JSON.parse(JSON.stringify(nodes || [])),
      edges: JSON.parse(JSON.stringify(edges || [])),
      createdAt: Date.now(),
    };
    await db.templates.add(tpl);
    return tpl;
  },

  async deleteCustomTemplate(id) {
    await db.templates.delete(id);
  },
};

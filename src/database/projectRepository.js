import { DEFAULT_SETTINGS } from './db';

const STORAGE_KEYS = {
  PROJECTS: 'flowmap_projects',
  SETTINGS: 'flowmap_settings',
  TEMPLATES: 'flowmap_templates',
  CUSTOM_NODES: 'flowmap_custom_nodes',
};

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.error(`Failed to read ${key} from localStorage:`, err);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to write ${key} to localStorage:`, err);
    if (err?.name === 'QuotaExceededError') {
      throw new Error(
        'Browser localStorage quota exceeded. Export projects as JSON to free space.'
      );
    }
    throw new Error('Failed to save data to browser localStorage.');
  }
}

export const projectRepository = {
  async getAllProjects() {
    const projects = readStorage(STORAGE_KEYS.PROJECTS, []);
    return [...projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  },

  async getProjectById(id) {
    if (!id) return null;
    const projects = readStorage(STORAGE_KEYS.PROJECTS, []);
    return projects.find((p) => p.id === id) || null;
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
    const projects = readStorage(STORAGE_KEYS.PROJECTS, []);
    writeStorage(STORAGE_KEYS.PROJECTS, [project, ...projects]);
    return project;
  },

  async updateProject(id, updates) {
    if (!id) throw new Error('Project ID is required');
    const projects = readStorage(STORAGE_KEYS.PROJECTS, []);
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Project not found');

    const updated = {
      ...projects[index],
      ...updates,
      id,
      updatedAt: Date.now(),
    };
    const nextProjects = [...projects];
    nextProjects[index] = updated;
    writeStorage(STORAGE_KEYS.PROJECTS, nextProjects);
    return updated;
  },

  async renameProject(id, name) {
    return await this.updateProject(id, {
      name: name.trim() || 'Untitled Architecture',
    });
  },

  async duplicateProject(id) {
    const existing = await this.getProjectById(id);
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
    const projects = readStorage(STORAGE_KEYS.PROJECTS, []);
    writeStorage(
      STORAGE_KEYS.PROJECTS,
      projects.filter((p) => p.id !== id)
    );
  },

  async getSettings() {
    const stored = readStorage(STORAGE_KEYS.SETTINGS, null);
    if (!stored) {
      writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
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
    writeStorage(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  async getCustomTemplates() {
    const templates = readStorage(STORAGE_KEYS.TEMPLATES, []);
    return [...templates].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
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
    const templates = readStorage(STORAGE_KEYS.TEMPLATES, []);
    writeStorage(STORAGE_KEYS.TEMPLATES, [tpl, ...templates]);
    return tpl;
  },

  async deleteCustomTemplate(id) {
    const templates = readStorage(STORAGE_KEYS.TEMPLATES, []);
    writeStorage(
      STORAGE_KEYS.TEMPLATES,
      templates.filter((t) => t.id !== id)
    );
  },

  async getCustomNodes() {
    const customNodes = readStorage(STORAGE_KEYS.CUSTOM_NODES, []);
    return [...customNodes].sort(
      (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
    );
  },

  async saveCustomNode({
    label,
    badgeLabel = 'Custom',
    icon = 'Box',
    defaultUrl = '',
    description = '',
    defaultColor = '#2563EB',
  }) {
    const customNode = {
      id: `custom-node-${generateId()}`,
      type: 'custom',
      label: label.trim() || 'Custom Node',
      badgeLabel: badgeLabel.trim() || 'Custom',
      category: 'custom',
      icon,
      defaultTitle: label.trim() || 'Custom Node',
      defaultUrl,
      description,
      defaultColor,
      createdAt: Date.now(),
    };
    const customNodes = readStorage(STORAGE_KEYS.CUSTOM_NODES, []);
    writeStorage(STORAGE_KEYS.CUSTOM_NODES, [customNode, ...customNodes]);
    return customNode;
  },

  async deleteCustomNode(id) {
    const customNodes = readStorage(STORAGE_KEYS.CUSTOM_NODES, []);
    writeStorage(
      STORAGE_KEYS.CUSTOM_NODES,
      customNodes.filter((n) => n.id !== id)
    );
  },
};

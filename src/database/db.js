import Dexie from 'dexie';

export const db = new Dexie('FlowMapDB');

db.version(1).stores({
  projects: 'id, name, createdAt, updatedAt',
  settings: 'id',
  templates: 'id, name, category, createdAt',
});

db.version(2).stores({
  projects: 'id, name, createdAt, updatedAt',
  settings: 'id',
  templates: 'id, name, category, createdAt',
  customNodes: 'id, label, createdAt',
});

export const DEFAULT_SETTINGS = {
  id: 'app-settings',
  theme: 'light',
  preferences: {
    showWelcomeBanner: true,
    confirmBeforeDelete: true,
  },
  editorSettings: {
    defaultEdgeStyle: 'smoothstep',
    showMiniMap: false,
    showGrid: false,
    snapToGrid: false,
    gridSize: 16,
    autoSaveDelay: 800,
    animatedEdges: true,
  },
};

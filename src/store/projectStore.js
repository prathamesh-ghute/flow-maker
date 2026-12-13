import { create } from 'zustand';
import { projectRepository } from '../database/projectRepository';

export const useProjectStore = create((set, get) => ({
  projects: [],
  customTemplates: [],
  customNodes: [],
  loading: false,
  error: null,

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const projects = await projectRepository.getAllProjects();
      set({ projects, loading: false });
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      set({
        error: err.message || 'Failed to load projects from IndexedDB',
        loading: false,
      });
    }
  },

  createProject: async (payload) => {
    try {
      const created = await projectRepository.createProject(payload);
      set({ projects: [created, ...get().projects] });
      return created;
    } catch (err) {
      console.error('Failed to create project:', err);
      set({ error: err.message || 'Failed to create project' });
      throw err;
    }
  },

  renameProject: async (id, name) => {
    try {
      const updated = await projectRepository.renameProject(id, name);
      set({
        projects: get().projects.map((p) => (p.id === id ? updated : p)),
      });
      return updated;
    } catch (err) {
      console.error('Failed to rename project:', err);
      set({ error: err.message || 'Failed to rename project' });
      throw err;
    }
  },

  duplicateProject: async (id) => {
    try {
      const copy = await projectRepository.duplicateProject(id);
      set({ projects: [copy, ...get().projects] });
      return copy;
    } catch (err) {
      console.error('Failed to duplicate project:', err);
      set({ error: err.message || 'Failed to duplicate project' });
      throw err;
    }
  },

  deleteProject: async (id) => {
    try {
      await projectRepository.deleteProject(id);
      set({
        projects: get().projects.filter((p) => p.id !== id),
      });
    } catch (err) {
      console.error('Failed to delete project:', err);
      set({ error: err.message || 'Failed to delete project' });
      throw err;
    }
  },

  fetchCustomTemplates: async () => {
    try {
      const customTemplates = await projectRepository.getCustomTemplates();
      set({ customTemplates });
    } catch (err) {
      console.error('Failed to load custom templates:', err);
    }
  },

  saveCustomTemplate: async (payload) => {
    const tpl = await projectRepository.saveCustomTemplate(payload);
    set({ customTemplates: [tpl, ...get().customTemplates] });
    return tpl;
  },

  deleteCustomTemplate: async (id) => {
    await projectRepository.deleteCustomTemplate(id);
    set({
      customTemplates: get().customTemplates.filter((t) => t.id !== id),
    });
  },

  fetchCustomNodes: async () => {
    try {
      const customNodes = await projectRepository.getCustomNodes();
      set({ customNodes });
    } catch (err) {
      console.error('Failed to load custom nodes:', err);
    }
  },

  saveCustomNode: async (payload) => {
    const created = await projectRepository.saveCustomNode(payload);
    set({ customNodes: [created, ...get().customNodes] });
    return created;
  },

  deleteCustomNode: async (id) => {
    await projectRepository.deleteCustomNode(id);
    set({
      customNodes: get().customNodes.filter((n) => n.id !== id),
    });
  },
}));

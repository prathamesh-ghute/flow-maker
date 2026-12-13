import { useEffect } from 'react';
import { useEditorStore } from '../store/editorStore';
import { useSettingsStore } from '../store/settingsStore';

export function useAutoSave() {
  const isDirty = useEditorStore((s) => s.isDirty);
  const projectId = useEditorStore((s) => s.projectId);
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const projectName = useEditorStore((s) => s.projectName);
  const projectDescription = useEditorStore((s) => s.projectDescription);
  const viewport = useEditorStore((s) => s.viewport);
  const saveNow = useEditorStore((s) => s.saveNow);

  const autoSaveDelay = useSettingsStore(
    (s) => s.editorSettings?.autoSaveDelay ?? 800
  );

  useEffect(() => {
    if (!projectId || !isDirty) return;

    const timer = setTimeout(() => {
      saveNow();
    }, autoSaveDelay);

    return () => clearTimeout(timer);
  }, [
    projectId,
    isDirty,
    nodes,
    edges,
    projectName,
    projectDescription,
    viewport,
    autoSaveDelay,
    saveNow,
  ]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (useEditorStore.getState().isDirty) {
        useEditorStore.getState().saveNow();
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);
}

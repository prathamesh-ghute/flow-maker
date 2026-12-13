import { useEffect } from 'react';
import { useEditorStore } from '../store/editorStore';

function isInputFocused(target) {
  if (!target) return false;
  const tag = target.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    return true;
  }
  if (target.isContentEditable) {
    return true;
  }
  return false;
}

export function useKeyboardShortcuts({ onShowSavedToast } = {}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isInputFocused(e.target)) {
        // Allow Ctrl+S even when editing inputs, otherwise ignore shortcuts
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          useEditorStore.getState().saveNow();
          onShowSavedToast?.();
        }
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const store = useEditorStore.getState();

      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.undo();
      } else if ((mod && key === 'z' && e.shiftKey) || (mod && key === 'y')) {
        e.preventDefault();
        store.redo();
      } else if (mod && key === 's') {
        e.preventDefault();
        store.saveNow();
        onShowSavedToast?.();
      } else if (mod && key === 'c') {
        e.preventDefault();
        store.copySelected();
      } else if (mod && key === 'v') {
        e.preventDefault();
        store.pasteClipboard();
      } else if (mod && key === 'd') {
        e.preventDefault();
        store.duplicateSelected();
      } else if (mod && key === 'a') {
        e.preventDefault();
        store.selectAll();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        store.deleteSelected();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onShowSavedToast]);
}

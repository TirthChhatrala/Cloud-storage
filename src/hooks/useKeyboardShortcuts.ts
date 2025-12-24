import { useEffect, useCallback } from 'react';

interface KeyboardShortcutsConfig {
  onDelete: () => void;
  onRename: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onCut: () => void;
  onSelectAll: () => void;
  onEscape: () => void;
  hasSelection: boolean;
  hasClipboard: boolean;
  canEdit: boolean;
}

export function useKeyboardShortcuts({
  onDelete,
  onRename,
  onCopy,
  onPaste,
  onCut,
  onSelectAll,
  onEscape,
  hasSelection,
  hasClipboard,
  canEdit,
}: KeyboardShortcutsConfig) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      if (e.key === 'Escape') {
        onEscape();
      }
      return;
    }

    const isCtrlOrCmd = e.ctrlKey || e.metaKey;

    switch (e.key) {
      case 'Delete':
      case 'Backspace':
        if (hasSelection && canEdit) {
          e.preventDefault();
          onDelete();
        }
        break;

      case 'F2':
        if (hasSelection && canEdit) {
          e.preventDefault();
          onRename();
        }
        break;

      case 'c':
        if (isCtrlOrCmd && hasSelection) {
          e.preventDefault();
          onCopy();
        }
        break;

      case 'v':
        if (isCtrlOrCmd && hasClipboard && canEdit) {
          e.preventDefault();
          onPaste();
        }
        break;

      case 'x':
        if (isCtrlOrCmd && hasSelection && canEdit) {
          e.preventDefault();
          onCut();
        }
        break;

      case 'a':
        if (isCtrlOrCmd) {
          e.preventDefault();
          onSelectAll();
        }
        break;

      case 'Escape':
        e.preventDefault();
        onEscape();
        break;
    }
  }, [onDelete, onRename, onCopy, onPaste, onCut, onSelectAll, onEscape, hasSelection, hasClipboard, canEdit]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
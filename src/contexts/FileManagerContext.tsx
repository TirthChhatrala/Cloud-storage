import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useFileManager } from '@/hooks/useFileManager';
import { useUploadManager } from '@/hooks/useUploadManager';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { ContextMenuPosition } from '@/types/fileSystem';

interface FileManagerContextType extends ReturnType<typeof useFileManager> {
  uploads: ReturnType<typeof useUploadManager>['uploads'];
  addUploads: ReturnType<typeof useUploadManager>['addUploads'];
  pauseUpload: ReturnType<typeof useUploadManager>['pauseUpload'];
  resumeUpload: ReturnType<typeof useUploadManager>['resumeUpload'];
  cancelUpload: ReturnType<typeof useUploadManager>['cancelUpload'];
  cancelAllUploads: ReturnType<typeof useUploadManager>['cancelAllUploads'];
  contextMenu: ContextMenuPosition | null;
  setContextMenu: (pos: ContextMenuPosition | null) => void;
  renamingId: string | null;
  setRenamingId: (id: string | null) => void;
  isCreatingFolder: boolean;
  setIsCreatingFolder: (value: boolean) => void;
}

const FileManagerContext = createContext<FileManagerContextType | null>(null);

export function FileManagerProvider({ children }: { children: ReactNode }) {
  const fileManager = useFileManager();
  const [contextMenu, setContextMenu] = useState<ContextMenuPosition | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const uploadManager = useUploadManager(
    useCallback((name: string, size: number, data?: string) => {
      fileManager.createFile(name, size, data);
    }, [fileManager])
  );

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onDelete: () => {
      const ids = Array.from(fileManager.state.selectedIds);
      if (ids.length > 0) {
        fileManager.deleteItems(ids);
      }
    },
    onRename: () => {
      const ids = Array.from(fileManager.state.selectedIds);
      if (ids.length === 1) {
        setRenamingId(ids[0]);
      }
    },
    onCopy: () => {
      const ids = Array.from(fileManager.state.selectedIds);
      if (ids.length > 0) {
        fileManager.copyItems(ids);
      }
    },
    onPaste: () => {
      fileManager.pasteItems();
    },
    onCut: () => {
      const ids = Array.from(fileManager.state.selectedIds);
      if (ids.length > 0) {
        fileManager.cutItems(ids);
      }
    },
    onSelectAll: () => {
      fileManager.selectAll();
    },
    onEscape: () => {
      fileManager.clearSelection();
      setContextMenu(null);
      setRenamingId(null);
      setIsCreatingFolder(false);
    },
    hasSelection: fileManager.state.selectedIds.size > 0,
    hasClipboard: fileManager.state.clipboard !== null,
    canEdit: fileManager.state.userRole !== 'viewer',
  });

  const value: FileManagerContextType = {
    ...fileManager,
    ...uploadManager,
    contextMenu,
    setContextMenu,
    renamingId,
    setRenamingId,
    isCreatingFolder,
    setIsCreatingFolder,
  };

  return (
    <FileManagerContext.Provider value={value}>
      {children}
    </FileManagerContext.Provider>
  );
}

export function useFileManagerContext() {
  const context = useContext(FileManagerContext);
  if (!context) {
    throw new Error('useFileManagerContext must be used within FileManagerProvider');
  }
  return context;
}
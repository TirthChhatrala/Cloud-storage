import { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import { FileNode } from '@/types/fileSystem';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { FileItem } from './FileItem';
import { NewFolderItem } from './NewFolderItem';

export function FileGrid() {
  const {
    state,
    getFilteredContents,
    clearSelection,
    setContextMenu,
    isCreatingFolder,
    setIsCreatingFolder,
  } = useFileManagerContext();

  const containerRef = useRef<HTMLDivElement>(null);
  const contents = useMemo(() => getFilteredContents(), [getFilteredContents]);

  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      clearSelection();
    }
  }, [clearSelection]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      clearSelection();
      setContextMenu({ x: e.clientX, y: e.clientY });
    }
  }, [clearSelection, setContextMenu]);

  // Empty state
  if (contents.length === 0 && !isCreatingFolder) {
    return (
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        onContextMenu={handleContextMenu}
        className="flex-1 flex flex-col items-center justify-center p-8 text-center"
      >
        <div className="w-32 h-32 mb-6 rounded-full bg-muted flex items-center justify-center">
          <svg
            className="w-16 h-16 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium mb-2">This folder is empty</h3>
        <p className="text-muted-foreground max-w-sm">
          {state.searchQuery
            ? 'No items match your search'
            : 'Drop files here or click the "New" button to get started'}
        </p>
      </div>
    );
  }

  if (state.viewMode === 'grid') {
    return (
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        onContextMenu={handleContextMenu}
        className="flex-1 overflow-auto p-4 scrollbar-thin"
      >
        <div className="grid gap-4 w-full" style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
        }}>
          {isCreatingFolder && (
            <NewFolderItem 
              onComplete={() => setIsCreatingFolder(false)} 
              viewMode="grid"
            />
          )}
          {contents.map(node => (
            <FileItem key={node.id} node={node} viewMode="grid" />
          ))}
        </div>
      </div>
    );
  }

  // List view
  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      onContextMenu={handleContextMenu}
      className="flex-1 overflow-auto scrollbar-thin"
    >
      {/* List header */}
      <div className="flex items-center gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b sticky top-0 bg-background">
        <div className="w-6" />
        <div className="flex-1">Name</div>
        <div className="w-24 text-right hidden sm:block">Size</div>
        <div className="w-40 text-right hidden md:block">Modified</div>
      </div>

      {isCreatingFolder && (
        <NewFolderItem 
          onComplete={() => setIsCreatingFolder(false)} 
          viewMode="list"
        />
      )}
      {contents.map(node => (
        <FileItem key={node.id} node={node} viewMode="list" />
      ))}
    </div>
  );
}
import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Star } from 'lucide-react';
import { FileNode, formatFileSize, formatDate } from '@/types/fileSystem';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { FileIcon } from './FileIcon';
import { cn } from '@/lib/utils';

interface FileItemProps {
  node: FileNode;
  viewMode: 'grid' | 'list';
  style?: React.CSSProperties;
}

export const FileItem = memo(function FileItem({ node, viewMode, style }: FileItemProps) {
  const {
    state,
    selectItem,
    navigateToFolder,
    renameItem,
    renamingId,
    setRenamingId,
    setContextMenu,
    checkNameExists,
    isAncestor,
    openFile,
  } = useFileManagerContext();

  const [editName, setEditName] = useState(node.name);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const isSelected = state.selectedIds.has(node.id);
  const isRenaming = renamingId === node.id;
  const canEdit = state.userRole !== 'viewer';

  // Drag setup
  const {
    attributes: dragAttributes,
    listeners: dragListeners,
    setNodeRef: setDragRef,
    transform,
    isDragging,
  } = useDraggable({
    id: node.id,
    data: { node },
    disabled: !canEdit,
  });

  // Drop setup
  const {
    setNodeRef: setDropRef,
    isOver,
    active,
  } = useDroppable({
    id: node.id,
    data: { node },
    disabled: node.type !== 'folder',
  });

  // Combine refs
  const combinedRef = (element: HTMLDivElement | null) => {
    setDragRef(element);
    if (node.type === 'folder') {
      setDropRef(element);
    }
  };

  // Check if drop is valid
  const isValidDropTarget = useCallback(() => {
    if (!active || node.type !== 'folder') return false;
    const draggedId = active.id as string;
    // Can't drop on itself or its children
    return draggedId !== node.id && !isAncestor(draggedId, node.id);
  }, [active, node.id, node.type, isAncestor]);

  const showDropIndicator = isOver && isValidDropTarget();

  // Focus input when renaming starts
  useEffect(() => {
    if (isRenaming && inputRef.current) {
      setEditName(node.name);
      inputRef.current.focus();
      // Select filename without extension for files
      if (node.type === 'file' && node.name.includes('.')) {
        const lastDot = node.name.lastIndexOf('.');
        inputRef.current.setSelectionRange(0, lastDot);
      } else {
        inputRef.current.select();
      }
    }
  }, [isRenaming, node.name, node.type]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    selectItem(node.id, e.ctrlKey || e.metaKey, e.shiftKey);
  }, [selectItem, node.id]);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'folder') {
      navigateToFolder(node.id);
    } else {
      // Open file for preview
      openFile(node);
    }
  }, [navigateToFolder, node, openFile]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSelected) {
      selectItem(node.id, false, false);
    }
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, [isSelected, selectItem, node.id, setContextMenu]);

  const handleRenameSubmit = useCallback(() => {
    const trimmedName = editName.trim();
    
    if (!trimmedName) {
      setError('Name cannot be empty');
      return;
    }

    if (trimmedName !== node.name && checkNameExists(trimmedName, node.id)) {
      setError('A file or folder with this name already exists');
      return;
    }

    renameItem(node.id, trimmedName);
    setRenamingId(null);
    setError('');
  }, [editName, node.id, node.name, checkNameExists, renameItem, setRenamingId]);

  const handleRenameKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    } else if (e.key === 'Escape') {
      setRenamingId(null);
      setEditName(node.name);
      setError('');
    }
  }, [handleRenameSubmit, setRenamingId, node.name]);

  const dragStyle = transform ? {
    transform: CSS.Translate.toString(transform),
    zIndex: 1000,
    opacity: 0.8,
  } : undefined;

  if (viewMode === 'grid') {
    return (
      <div
        ref={combinedRef}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
        className={cn(
          'file-item flex flex-col items-center p-4 text-center',
          isSelected && 'selected',
          showDropIndicator && 'drop-target',
          isDragging && 'opacity-50'
        )}
        style={{ ...style, ...dragStyle }}
        {...dragAttributes}
        {...dragListeners}
      >
        <div className="relative">
          <FileIcon 
            type={node.type} 
            category={node.category} 
            size={48} 
            className="mb-2"
          />
          {node.isStarred && (
            <Star className="absolute -top-1 -right-1 w-5 h-5 fill-yellow-400 text-yellow-400" />
          )}
        </div>
        
        {isRenaming ? (
          <div className="w-full">
            <input
              ref={inputRef}
              type="text"
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                setError('');
              }}
              onBlur={handleRenameSubmit}
              onKeyDown={handleRenameKeyDown}
              className={cn(
                'w-full px-2 py-1 text-sm text-center bg-background border rounded outline-none',
                'focus:ring-2 focus:ring-primary',
                error && 'border-destructive'
              )}
            />
            {error && (
              <p className="text-xs text-destructive mt-1">{error}</p>
            )}
          </div>
        ) : (
          <span className="text-sm font-medium line-clamp-2 break-all">
            {node.name}
          </span>
        )}
      </div>
    );
  }

  // List view
  return (
    <div
      ref={combinedRef}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      className={cn(
        'file-item flex items-center gap-4 px-4 py-2',
        isSelected && 'selected',
        showDropIndicator && 'drop-target',
        isDragging && 'opacity-50'
      )}
      style={{ ...style, ...dragStyle }}
      {...dragAttributes}
      {...dragListeners}
    >
      <div className="relative flex-shrink-0">
        <FileIcon type={node.type} category={node.category} size={24} />
        {node.isStarred && (
          <Star className="absolute -top-1 -right-1 w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        {isRenaming ? (
          <div>
            <input
              ref={inputRef}
              type="text"
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                setError('');
              }}
              onBlur={handleRenameSubmit}
              onKeyDown={handleRenameKeyDown}
              className={cn(
                'w-full px-2 py-1 text-sm bg-background border rounded outline-none',
                'focus:ring-2 focus:ring-primary',
                error && 'border-destructive'
              )}
            />
            {error && (
              <p className="text-xs text-destructive mt-1">{error}</p>
            )}
          </div>
        ) : (
          <span className="text-sm font-medium truncate block">{node.name}</span>
        )}
      </div>

      <span className="text-sm text-muted-foreground w-24 text-right hidden sm:block">
        {node.type === 'file' ? formatFileSize(node.size) : '--'}
      </span>

      <span className="text-sm text-muted-foreground w-40 text-right hidden md:block">
        {formatDate(node.updatedAt)}
      </span>
    </div>
  );
});
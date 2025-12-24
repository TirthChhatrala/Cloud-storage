import { useState, useCallback, memo } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { FileNode } from '@/types/fileSystem';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { FileIcon } from './FileIcon';
import { cn } from '@/lib/utils';

interface TreeNodeProps {
  node: FileNode;
  depth: number;
}

const TreeNode = memo(function TreeNode({ node, depth }: TreeNodeProps) {
  const {
    state,
    navigateToFolder,
    toggleFolderExpand,
  } = useFileManagerContext();

  const isExpanded = state.expandedFolderIds.has(node.id);
  const isActive = state.currentFolderId === node.id;
  const hasChildren = node.children && node.children.length > 0;

  const handleClick = useCallback(() => {
    navigateToFolder(node.id);
  }, [navigateToFolder, node.id]);

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFolderExpand(node.id);
  }, [toggleFolderExpand, node.id]);

  if (node.type !== 'folder') return null;

  return (
    <div>
      <div
        onClick={handleClick}
        className={cn(
          'flex items-center gap-1 px-2 py-1.5 cursor-pointer rounded-md transition-colors group',
          'hover:bg-sidebar-accent',
          isActive && 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <button
          onClick={handleToggle}
          className={cn(
            'p-0.5 rounded hover:bg-background/50 transition-transform',
            !hasChildren && 'invisible'
          )}
        >
          {isExpanded ? (
            <ChevronDown size={14} className="text-muted-foreground" />
          ) : (
            <ChevronRight size={14} className="text-muted-foreground" />
          )}
        </button>
        <FileIcon type="folder" isOpen={isExpanded} size={18} />
        <span className="text-sm truncate flex-1">{node.name}</span>
      </div>

      {isExpanded && node.children && (
        <div>
          {node.children
            .filter(child => child.type === 'folder')
            .map(child => (
              <TreeNode key={child.id} node={child} depth={depth + 1} />
            ))}
        </div>
      )}
    </div>
  );
});

export function FolderTree() {
  const { state, navigateToFolder } = useFileManagerContext();

  const isRootActive = state.currentFolderId === null;

  return (
    <div className="py-2">
      {/* Root folder */}
      <div
        onClick={() => navigateToFolder(null)}
        className={cn(
          'flex items-center gap-2 px-3 py-2 cursor-pointer rounded-md transition-colors mx-2',
          'hover:bg-sidebar-accent',
          isRootActive && 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
        )}
      >
        <FileIcon type="folder" isOpen={isRootActive} size={18} />
        <span className="text-sm font-medium">My Drive</span>
      </div>

      {/* Folder tree */}
      <div className="mt-1 px-1">
        {state.files
          .filter(node => node.type === 'folder')
          .map(node => (
            <TreeNode key={node.id} node={node} depth={0} />
          ))}
      </div>
    </div>
  );
}
import { DragOverlay as DndDragOverlay } from '@dnd-kit/core';
import { FileNode } from '@/types/fileSystem';
import { FileIcon } from './FileIcon';

interface DragOverlayProps {
  activeNode: FileNode | null;
  selectedCount: number;
}

export function DragOverlay({ activeNode, selectedCount }: DragOverlayProps) {
  if (!activeNode) return null;

  return (
    <DndDragOverlay>
      <div className="flex items-center gap-3 px-4 py-2 bg-card border rounded-lg shadow-lg">
        <FileIcon type={activeNode.type} category={activeNode.category} size={24} />
        <span className="text-sm font-medium">
          {selectedCount > 1 ? `${selectedCount} items` : activeNode.name}
        </span>
      </div>
    </DndDragOverlay>
  );
}
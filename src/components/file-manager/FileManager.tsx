import { useState, useCallback } from 'react';
import { 
  DndContext, 
  DragStartEvent, 
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { FileManagerProvider, useFileManagerContext } from '@/contexts/FileManagerContext';
import { FileNode } from '@/types/fileSystem';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Toolbar } from './Toolbar';
import { Breadcrumbs } from './Breadcrumbs';
import { FileGrid } from './FileGrid';
import { ContextMenu } from './ContextMenu';
import { UploadProgress } from './UploadProgress';
import { DragOverlay } from './DragOverlay';
import { FilePreview } from './FilePreview';

function FileManagerContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNode, setActiveNode] = useState<FileNode | null>(null);
  
  const { state, moveItems, selectItem, findNodeById } = useFileManagerContext();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const node = event.active.data.current?.node as FileNode;
    if (node) {
      setActiveNode(node);
      // Add to selection if not already selected
      if (!state.selectedIds.has(node.id)) {
        selectItem(node.id, false, false);
      }
    }
  }, [state.selectedIds, selectItem]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveNode(null);
    
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const targetNode = over.data.current?.node as FileNode | undefined;
    if (!targetNode || targetNode.type !== 'folder') return;

    // Move all selected items
    const idsToMove = state.selectedIds.size > 0 
      ? Array.from(state.selectedIds)
      : [active.id as string];

    moveItems(idsToMove, targetNode.id);
  }, [state.selectedIds, moveItems]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen flex flex-col bg-background">
        <Header 
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
          sidebarOpen={sidebarOpen}
        />
        
        <div className="flex-1 flex overflow-hidden">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          
          <main className="flex-1 flex flex-col min-w-0">
            <Toolbar />
            
            <div className="px-4 py-2 border-b">
              <Breadcrumbs />
            </div>
            
            <FileGrid />
          </main>
        </div>

        <ContextMenu />
        <UploadProgress />
        <FilePreview />
        <DragOverlay 
          activeNode={activeNode} 
          selectedCount={state.selectedIds.size}
        />
      </div>
    </DndContext>
  );
}

export function FileManager() {
  return (
    <FileManagerProvider>
      <FileManagerContent />
    </FileManagerProvider>
  );
}
import { useEffect, useRef } from 'react';
import { 
  FolderPlus, 
  FilePlus, 
  Copy, 
  Scissors, 
  Clipboard, 
  Trash2, 
  Pencil, 
  Download, 
  Info,
  Star,
  RotateCcw,
} from 'lucide-react';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { cn } from '@/lib/utils';

interface MenuItem {
  label: string;
  icon: typeof Copy;
  action: () => void;
  disabled?: boolean;
  divider?: boolean;
  destructive?: boolean;
  highlight?: boolean;
}

export function ContextMenu() {
  const {
    contextMenu,
    setContextMenu,
    state,
    createFolder,
    copyItems,
    cutItems,
    pasteItems,
    deleteItems,
    setRenamingId,
    setIsCreatingFolder,
    toggleStar,
    restoreItems,
    findNodeById,
    downloadItems,
  } = useFileManagerContext();

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setContextMenu(null);
      }
    }

    if (contextMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [contextMenu, setContextMenu]);

  if (!contextMenu) return null;

  const selectedIds = Array.from(state.selectedIds);
  const hasSelection = selectedIds.length > 0;
  const singleSelection = selectedIds.length === 1;
  const canEdit = state.userRole !== 'viewer';
  const hasClipboard = state.clipboard !== null;
  const hasFileSelection = selectedIds.some(id => findNodeById(id)?.type === 'file');

  // Check if all selected items are starred
  const allStarred = selectedIds.length > 0 && selectedIds.every(id => {
    const node = findNodeById(id);
    return node?.isStarred;
  });

  // Build menu items baseced on current stion
  let menuItems: MenuItem[] = [];

  if (state.currentSection === 'trash') {
    // Trash context menu
    menuItems = [
      {
        label: 'Restore',
        icon: RotateCcw,
        action: () => {
          if (hasSelection) restoreItems(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasSelection,
      },
      {
        label: 'Delete Forever',
        icon: Trash2,
        action: () => {
          if (hasSelection) deleteItems(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasSelection,
        destructive: true,
      },
    ];
  } else {
    // Normal context menu
    menuItems = [
      {
        label: 'New Folder',
        icon: FolderPlus,
        action: () => {
          setIsCreatingFolder(true);
          setContextMenu(null);
        },
        disabled: !canEdit || state.currentSection !== 'my-drive',
      },
      {
        label: allStarred ? 'Remove Star' : 'Add Star',
        icon: Star,
        action: () => {
          if (hasSelection) toggleStar(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasSelection,
        highlight: allStarred,
      },
      {
        label: 'Rename',
        icon: Pencil,
        action: () => {
          if (singleSelection) {
            setRenamingId(selectedIds[0]);
          }
          setContextMenu(null);
        },
        disabled: !singleSelection || !canEdit,
        divider: true,
      },
      {
        label: 'Download',
        icon: Download,
        action: () => {
          if (hasFileSelection) downloadItems(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasFileSelection,
      },
      {
        label: 'Copy',
        icon: Copy,
        action: () => {
          if (hasSelection) copyItems(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasSelection,
      },
      {
        label: 'Cut',
        icon: Scissors,
        action: () => {
          if (hasSelection) cutItems(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasSelection || !canEdit,
      },
      {
        label: 'Paste',
        icon: Clipboard,
        action: () => {
          pasteItems();
          setContextMenu(null);
        },
        disabled: !hasClipboard || !canEdit,
        divider: true,
      },
      {
        label: 'Move to Trash',
        icon: Trash2,
        action: () => {
          if (hasSelection) deleteItems(selectedIds);
          setContextMenu(null);
        },
        disabled: !hasSelection || !canEdit,
        destructive: true,
      },
    ];
  }

  // Position adjustment to keep menu in viewport
  const adjustedPosition = {
    x: Math.min(contextMenu.x, window.innerWidth - 200),
    y: Math.min(contextMenu.y, window.innerHeight - 300),
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-50 min-w-[180px] bg-popover border border-border rounded-lg shadow-context-menu animate-scale-in overflow-hidden"
      style={{ left: adjustedPosition.x, top: adjustedPosition.y }}
    >
      <div className="py-1">
        {menuItems.map((item, index) => (
          <div key={item.label}>
            {item.divider && index > 0 && (
              <div className="h-px bg-border my-1" />
            )}
            <button
              onClick={item.action}
              disabled={item.disabled}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 text-sm text-left transition-colors',
                'hover:bg-accent focus:bg-accent outline-none',
                item.disabled && 'opacity-40 cursor-not-allowed hover:bg-transparent',
                item.destructive && !item.disabled && 'text-destructive hover:bg-destructive/10',
                item.highlight && !item.disabled && 'text-yellow-500'
              )}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
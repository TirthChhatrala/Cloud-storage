import { HardDrive, Clock, Star, Trash2, Cloud, X } from 'lucide-react';
import { FolderTree } from './FolderTree';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ViewSection, formatFileSize } from '@/types/fileSystem';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickAccessItems: { icon: typeof Clock; label: string; section: ViewSection }[] = [
  { icon: Clock, label: 'Recent', section: 'recent' },
  { icon: Star, label: 'Starred', section: 'starred' },
  { icon: Trash2, label: 'Trash', section: 'trash' },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { state, setCurrentSection, getStorageUsed } = useFileManagerContext();
  const storageUsed = getStorageUsed();
  const totalStorage = 15 * 1024 * 1024 * 1024; // 15 GB
  const usagePercent = Math.min((storageUsed / totalStorage) * 100, 100);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:relative inset-y-0 left-0 z-50 lg:z-0',
          'w-64 bg-sidebar border-r flex flex-col',
          'transform transition-transform duration-200 ease-out',
          'lg:transform-none',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-between p-4 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <HardDrive size={18} className="text-primary-foreground" />
            </div>
            <span className="font-semibold">Drive</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={20} />
          </Button>
        </div>

        {/* My Drive button */}
        <div className="px-2 py-2">
          <button
            onClick={() => setCurrentSection('my-drive')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md',
              'transition-colors',
              state.currentSection === 'my-drive'
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-foreground hover:bg-sidebar-accent'
            )}
          >
            <HardDrive size={18} />
            <span>My Drive</span>
          </button>
        </div>

        {/* Folder tree */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {state.currentSection === 'my-drive' && <FolderTree />}
        </div>

        {/* Quick access */}
        <div className="border-t p-2">
          {quickAccessItems.map(item => (
            <button
              key={item.label}
              onClick={() => setCurrentSection(item.section)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md',
                'transition-colors',
                state.currentSection === item.section
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground'
              )}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.section === 'trash' && state.trash.length > 0 && (
                <span className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">
                  {state.trash.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Storage indicator */}
        <div className="border-t p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Cloud size={14} />
            <span>Storage</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {formatFileSize(storageUsed)} of 15 GB used
          </div>
        </div>
      </aside>
    </>
  );
}
import { ChevronRight, Home, Clock, Star, Trash2 } from 'lucide-react';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { cn } from '@/lib/utils';

const sectionLabels = {
  'my-drive': 'My Drive',
  'recent': 'Recent',
  'starred': 'Starred',
  'trash': 'Trash',
};

const sectionIcons = {
  'my-drive': Home,
  'recent': Clock,
  'starred': Star,
  'trash': Trash2,
};

export function Breadcrumbs() {
  const { state, getBreadcrumbs, navigateToFolder, setCurrentSection } = useFileManagerContext();
  
  // For non-my-drive sections, just show the section name
  if (state.currentSection !== 'my-drive') {
    const Icon = sectionIcons[state.currentSection];
    return (
      <nav className="flex items-center gap-1 text-sm">
        <button
          onClick={() => setCurrentSection('my-drive')}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Home size={14} />
          <span>My Drive</span>
        </button>
        <ChevronRight size={14} className="text-muted-foreground flex-shrink-0" />
        <div className="flex items-center gap-1.5 px-2 py-1 font-medium text-foreground">
          <Icon size={14} />
          <span>{sectionLabels[state.currentSection]}</span>
        </div>
      </nav>
    );
  }

  const breadcrumbs = getBreadcrumbs();

  return (
    <nav className="flex items-center gap-1 text-sm overflow-x-auto">
      {breadcrumbs.map((crumb, index) => (
        <div key={crumb.id ?? 'root'} className="flex items-center gap-1">
          {index > 0 && (
            <ChevronRight size={14} className="text-muted-foreground flex-shrink-0" />
          )}
          <button
            onClick={() => navigateToFolder(crumb.id)}
            className={cn(
              'flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors',
              'hover:bg-accent',
              index === breadcrumbs.length - 1 
                ? 'font-medium text-foreground' 
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {index === 0 && <Home size={14} />}
            <span className="truncate max-w-[150px]">{crumb.name}</span>
          </button>
        </div>
      ))}
    </nav>
  );
}
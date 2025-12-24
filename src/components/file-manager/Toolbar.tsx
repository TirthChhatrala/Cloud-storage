import { useState, useRef, useCallback } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { 
  Search, 
  Grid3X3, 
  List, 
  SortAsc, 
  SortDesc, 
  Filter, 
  Plus,
  FolderPlus,
  FilePlus,
  Upload,
  ChevronDown,
  Image,
  FileText,
  Video,
  Music,
  Archive,
  Code,
  FileSpreadsheet,
  Presentation,
  X
} from 'lucide-react';
import { FileCategory } from '@/types/fileSystem';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const categoryOptions: { value: FileCategory; label: string; icon: typeof Image }[] = [
  { value: 'image', label: 'Images', icon: Image },
  { value: 'document', label: 'Documents', icon: FileText },
  { value: 'video', label: 'Videos', icon: Video },
  { value: 'audio', label: 'Audio', icon: Music },
  { value: 'archive', label: 'Archives', icon: Archive },
  { value: 'code', label: 'Code', icon: Code },
  { value: 'spreadsheet', label: 'Spreadsheets', icon: FileSpreadsheet },
  { value: 'presentation', label: 'Presentations', icon: Presentation },
];

const sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'size', label: 'Size' },
  { value: 'updatedAt', label: 'Modified' },
] as const;

export function Toolbar() {
  const {
    state,
    setViewMode,
    setSortBy,
    toggleSortOrder,
    setSearchQuery,
    setFilterByType,
    setIsCreatingFolder,
    createFile,
    addUploads,
  } = useFileManagerContext();

  const [searchValue, setSearchValue] = useState(state.searchQuery);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
  }, 300);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    debouncedSearch(value);
  };

  const clearSearch = () => {
    setSearchValue('');
    setSearchQuery('');
  };

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      addUploads(Array.from(files), state.currentFolderId || 'root');
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [addUploads, state.currentFolderId]);

  const canEdit = state.userRole !== 'viewer';

  return (
    <div className="flex items-center gap-3 p-3 border-b bg-background">
      {/* New button */}
      {canEdit && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="gap-2">
              <Plus size={16} />
              <span className="hidden sm:inline">New</span>
              <ChevronDown size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => setIsCreatingFolder(true)}>
              <FolderPlus size={16} className="mr-2" />
              New Folder
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => createFile('Untitled.txt', 0)}>
              <FilePlus size={16} className="mr-2" />
              New File
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
              <Upload size={16} className="mr-2" />
              Upload Files
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search files..."
          value={searchValue}
          onChange={handleSearchChange}
          className={cn(
            'w-full pl-9 pr-9 py-2 text-sm bg-secondary rounded-lg',
            'border border-transparent focus:border-primary focus:bg-background',
            'outline-none transition-colors'
          )}
        />
        {searchValue && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant={state.filterByType ? 'secondary' : 'ghost'} 
            size="icon"
            className={state.filterByType ? 'ring-1 ring-primary' : ''}
          >
            <Filter size={18} />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-48 p-2">
          <div className="text-xs font-medium text-muted-foreground mb-2 px-2">
            Filter by type
          </div>
          {state.filterByType && (
            <button
              onClick={() => setFilterByType(null)}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded hover:bg-accent text-destructive"
            >
              <X size={14} />
              Clear filter
            </button>
          )}
          {categoryOptions.map(option => (
            <button
              key={option.value}
              onClick={() => setFilterByType(
                state.filterByType === option.value ? null : option.value
              )}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded transition-colors',
                'hover:bg-accent',
                state.filterByType === option.value && 'bg-accent font-medium'
              )}
            >
              <option.icon size={14} />
              {option.label}
            </button>
          ))}
        </PopoverContent>
      </Popover>

      {/* Sort */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            {state.sortOrder === 'asc' ? <SortAsc size={18} /> : <SortDesc size={18} />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {sortOptions.map(option => (
            <DropdownMenuItem
              key={option.value}
              onClick={() => {
                if (state.sortBy === option.value) {
                  toggleSortOrder();
                } else {
                  setSortBy(option.value);
                }
              }}
              className={state.sortBy === option.value ? 'font-medium' : ''}
            >
              {option.label}
              {state.sortBy === option.value && (
                <span className="ml-auto text-xs text-muted-foreground">
                  {state.sortOrder === 'asc' ? '↑' : '↓'}
                </span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* View toggle */}
      <div className="flex items-center border rounded-lg overflow-hidden">
        <button
          onClick={() => setViewMode('grid')}
          className={cn(
            'p-2 transition-colors',
            state.viewMode === 'grid' 
              ? 'bg-primary text-primary-foreground' 
              : 'hover:bg-accent'
          )}
        >
          <Grid3X3 size={16} />
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={cn(
            'p-2 transition-colors',
            state.viewMode === 'list' 
              ? 'bg-primary text-primary-foreground' 
              : 'hover:bg-accent'
          )}
        >
          <List size={16} />
        </button>
      </div>
    </div>
  );
}
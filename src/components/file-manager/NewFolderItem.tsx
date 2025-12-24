import { useState, useRef, useEffect } from 'react';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { FileIcon } from './FileIcon';
import { cn } from '@/lib/utils';

interface NewFolderItemProps {
  onComplete: () => void;
  viewMode: 'grid' | 'list';
}

export function NewFolderItem({ onComplete, viewMode }: NewFolderItemProps) {
  const { createFolder, checkNameExists } = useFileManagerContext();
  const [name, setName] = useState('New Folder');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []);

  const handleSubmit = () => {
    const trimmedName = name.trim();
    
    if (!trimmedName) {
      setError('Name cannot be empty');
      return;
    }

    if (checkNameExists(trimmedName)) {
      setError('A folder with this name already exists');
      return;
    }

    createFolder(trimmedName);
    onComplete();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      onComplete();
    }
  };

  if (viewMode === 'grid') {
    return (
      <div className="file-item selected flex flex-col items-center p-4 text-center">
        <FileIcon type="folder" size={48} className="mb-2" />
        <div className="w-full">
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            onBlur={handleSubmit}
            onKeyDown={handleKeyDown}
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
      </div>
    );
  }

  return (
    <div className="file-item selected flex items-center gap-4 px-4 py-2">
      <FileIcon type="folder" size={24} />
      <div className="flex-1 min-w-0">
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          onBlur={handleSubmit}
          onKeyDown={handleKeyDown}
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
      <span className="text-sm text-muted-foreground w-24 text-right hidden sm:block">--</span>
      <span className="text-sm text-muted-foreground w-40 text-right hidden md:block">--</span>
    </div>
  );
}
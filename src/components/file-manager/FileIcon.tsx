import { 
  Folder, 
  FileText, 
  Image, 
  Video, 
  Music, 
  Archive, 
  Code, 
  FileSpreadsheet, 
  Presentation, 
  File,
  FolderOpen
} from 'lucide-react';
import { FileCategory, FileType } from '@/types/fileSystem';
import { cn } from '@/lib/utils';

interface FileIconProps {
  type: FileType;
  category?: FileCategory;
  isOpen?: boolean;
  className?: string;
  size?: number;
}

const categoryIcons: Record<FileCategory, typeof File> = {
  image: Image,
  document: FileText,
  video: Video,
  audio: Music,
  archive: Archive,
  code: Code,
  spreadsheet: FileSpreadsheet,
  presentation: Presentation,
  other: File,
};

const categoryColors: Record<FileCategory, string> = {
  image: 'text-pink-500',
  document: 'text-blue-500',
  video: 'text-purple-500',
  audio: 'text-orange-500',
  archive: 'text-amber-600',
  code: 'text-emerald-500',
  spreadsheet: 'text-green-600',
  presentation: 'text-red-500',
  other: 'text-muted-foreground',
};

export function FileIcon({ type, category = 'other', isOpen = false, className, size = 20 }: FileIconProps) {
  if (type === 'folder') {
    const Icon = isOpen ? FolderOpen : Folder;
    return <Icon size={size} className={cn('text-amber-500', className)} />;
  }

  const Icon = categoryIcons[category] || File;
  const colorClass = categoryColors[category] || 'text-muted-foreground';

  return <Icon size={size} className={cn(colorClass, className)} />;
}
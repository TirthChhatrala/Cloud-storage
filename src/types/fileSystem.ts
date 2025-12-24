export type FileType = 'file' | 'folder';

export type FileCategory = 
  | 'image' 
  | 'document' 
  | 'video' 
  | 'audio' 
  | 'archive' 
  | 'code' 
  | 'spreadsheet' 
  | 'presentation' 
  | 'other';

export type UserRole = 'owner' | 'editor' | 'viewer';

export type ViewSection = 'my-drive' | 'recent' | 'starred' | 'trash';

export interface FileNode {
  id: string;
  name: string;
  type: FileType;
  children?: FileNode[];
  size: number;
  createdAt: Date;
  updatedAt: Date;
  parentId: string | null;
  category?: FileCategory;
  extension?: string;
  isStarred?: boolean;
  isDeleted?: boolean;
  deletedAt?: Date;
  lastOpenedAt?: Date;
  data?: string; // File content as data URL or base64
}

export interface UploadItem {
  id: string;
  file: File;
  name: string;
  size: number;
  progress: number;
  status: 'pending' | 'uploading' | 'paused' | 'completed' | 'cancelled' | 'error';
  targetFolderId: string;
}

export interface FileManagerState {
  files: FileNode[];
  trash: FileNode[];
  selectedIds: Set<string>;
  expandedFolderIds: Set<string>;
  currentFolderId: string | null;
  currentSection: ViewSection;
  viewMode: 'grid' | 'list';
  sortBy: 'name' | 'size' | 'updatedAt';
  sortOrder: 'asc' | 'desc';
  searchQuery: string;
  filterByType: FileCategory | null;
  filterBySize: { min: number; max: number } | null;
  userRole: UserRole;
  clipboard: { ids: string[]; operation: 'copy' | 'cut' } | null;
  previewFile: FileNode | null;
}

export interface ContextMenuPosition {
  x: number;
  y: number;
}

export interface BreadcrumbItem {
  id: string | null;
  name: string;
}

export const FILE_EXTENSIONS: Record<FileCategory, string[]> = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'],
  document: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'md'],
  video: ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'webm'],
  audio: ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a'],
  archive: ['zip', 'rar', '7z', 'tar', 'gz'],
  code: ['js', 'ts', 'tsx', 'jsx', 'html', 'css', 'json', 'py', 'java', 'cpp', 'c'],
  spreadsheet: ['xls', 'xlsx', 'csv', 'ods'],
  presentation: ['ppt', 'pptx', 'odp'],
  other: [],
};

export function getCategoryFromExtension(extension: string): FileCategory {
  const ext = extension.toLowerCase();
  for (const [category, extensions] of Object.entries(FILE_EXTENSIONS)) {
    if (extensions.includes(ext)) {
      return category as FileCategory;
    }
  }
  return 'other';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
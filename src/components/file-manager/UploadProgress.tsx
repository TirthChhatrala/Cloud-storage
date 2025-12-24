import { Pause, Play, X, Upload, CheckCircle } from 'lucide-react';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { formatFileSize } from '@/types/fileSystem';
import { cn } from '@/lib/utils';

export function UploadProgress() {
  const { uploads, pauseUpload, resumeUpload, cancelUpload, cancelAllUploads } = useFileManagerContext();

  if (uploads.length === 0) return null;

  const completedCount = uploads.filter(u => u.status === 'completed').length;
  const totalCount = uploads.length;

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-card border rounded-lg shadow-lg overflow-hidden animate-slide-in z-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/50">
        <div className="flex items-center gap-2">
          <Upload size={16} className="text-primary" />
          <span className="text-sm font-medium">
            Uploading {completedCount}/{totalCount}
          </span>
        </div>
        <button
          onClick={cancelAllUploads}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Upload list */}
      <div className="max-h-64 overflow-y-auto">
        {uploads.map(upload => (
          <div key={upload.id} className="px-4 py-2 border-t">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm truncate flex-1 mr-2">{upload.name}</span>
              <div className="flex items-center gap-1">
                {upload.status === 'uploading' && (
                  <button
                    onClick={() => pauseUpload(upload.id)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    <Pause size={14} />
                  </button>
                )}
                {upload.status === 'paused' && (
                  <button
                    onClick={() => resumeUpload(upload.id)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    <Play size={14} />
                  </button>
                )}
                {upload.status === 'completed' && (
                  <CheckCircle size={14} className="text-success" />
                )}
                {upload.status !== 'completed' && (
                  <button
                    onClick={() => cancelUpload(upload.id)}
                    className="p-1 text-muted-foreground hover:text-destructive"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full transition-all duration-300',
                    upload.status === 'completed' ? 'bg-success' : 'bg-primary'
                  )}
                  style={{ width: `${upload.progress}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground w-12 text-right">
                {Math.round(upload.progress)}%
              </span>
            </div>

            <div className="text-xs text-muted-foreground mt-1">
              {formatFileSize(upload.size)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
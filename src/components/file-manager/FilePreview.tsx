import { Download, Star, Trash2 } from 'lucide-react';
import { useFileManagerContext } from '@/contexts/FileManagerContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatFileSize, formatDate } from '@/types/fileSystem';
import { cn } from '@/lib/utils';
import { PDFViewerModal } from './PDFViewerModal';
import { Separator } from '@/components/ui/separator';

export function FilePreview() {
  const { state, closePreview, toggleStar, deleteItems, downloadItems } = useFileManagerContext();
  const file = state.previewFile;

  if (!file) return null;

  const hasPreview = file.data && (
    file.category === 'image' ||
    file.category === 'video' ||
    file.category === 'audio' ||
    file.category === 'code' ||
    (file.category === 'document' && ['pdf', 'txt', 'md', 'json', 'xml'].includes(file.extension?.toLowerCase() || ''))
  );

  const getFileContent = () => {
    if (!file.data) {
      return null;
    }

    switch (file.category) {
      case 'image':
        return (
          <div className="flex items-center justify-center bg-secondary rounded-lg p-4 min-h-[300px]">
            <img
              src={file.data}
              alt={file.name}
              className="max-w-full max-h-[500px] object-contain rounded"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const parent = e.currentTarget.parentElement;
                if (parent) {
                  parent.innerHTML = '<div class="text-destructive">Failed to load image</div>';
                }
              }}
              onLoad={(e) => {
                console.log('Image loaded successfully');
              }}
            />
          </div>
        );

      case 'video':
        return (
          <div className="flex items-center justify-center bg-secondary rounded-lg p-4 min-h-[300px]">
            <video
              src={file.data}
              controls
              className="max-w-full max-h-[500px] rounded"
              onError={(e) => {
                console.error('Video error:', e);
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        );

      case 'audio':
        return (
          <div className="flex flex-col items-center justify-center bg-secondary rounded-lg p-8 min-h-[200px]">
            <div className="w-full max-w-md">
              <div className="text-center mb-4">
                <p className="text-lg font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">Audio File</p>
              </div>
              <audio 
                src={file.data} 
                controls 
                className="w-full"
                onError={(e) => {
                  console.error('Audio error:', e);
                }}
              >
                Your browser does not support the audio tag.
              </audio>
            </div>
          </div>
        );

      case 'document':
        if (file.extension?.toLowerCase() === 'pdf') {
          return file.data ? <PDFViewerModal file={file} /> : <div className="text-destructive">No PDF data available</div>;
        } else if (['txt', 'md', 'json', 'xml'].includes(file.extension?.toLowerCase() || '')) {
          return <TextPreview fileData={file.data} />;
        }
        return null;

      case 'code':
        return <CodePreview fileData={file.data} fileName={file.name} />;

      default:
        return null;
    }
  };

  const handleDelete = () => {
    deleteItems([file.id]);
    closePreview();
  };

  const handleToggleStar = () => {
    toggleStar([file.id]);
  };

  const handleDownload = () => {
    downloadItems([file.id]);
  };

  return (
    <Dialog open={!!file} onOpenChange={() => closePreview()}>
      <DialogContent className={cn('max-w-4xl max-h-[90vh] overflow-hidden flex flex-col')}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="truncate">{file.name}</span>
            {file.isStarred && <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {hasPreview ? (
            <div className="mb-4">
              {getFileContent()}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              <p>Preview not available for this file type.</p>
            </div>
          )}

          <Separator className="my-4" />

          <div className="w-full space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium">{file.extension?.toUpperCase() || 'Unknown'}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Size</span>
              <span className="font-medium">{formatFileSize(file.size)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Created</span>
              <span className="font-medium">{formatDate(file.createdAt)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Modified</span>
              <span className="font-medium">{formatDate(file.updatedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleStar}
            className={cn(file.isStarred && 'text-yellow-500')}
          >
            <Star className={cn('w-4 h-4 mr-1', file.isStarred && 'fill-yellow-400')} />
            {file.isStarred ? 'Unstar' : 'Star'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-1" />
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Text Preview Component
function TextPreview({ fileData }: { fileData: string }) {
  const getTextContent = () => {
    try {
      if (!fileData) {
        return 'No text content available';
      }
      
      // If data is a data URL, extract the base64 content
      if (fileData.startsWith('data:')) {
        const parts = fileData.split(',');
        if (parts.length < 2) {
          return 'Invalid data format';
        }
        const base64Data = parts[1];
        const text = atob(base64Data);
        return text || 'Empty file';
      }
      return fileData;
    } catch (err) {
      console.error('Error decoding text:', err);
      return 'Failed to load text content';
    }
  };

  const textContent = getTextContent();

  return (
    <div className="bg-secondary rounded-lg p-4 max-h-[600px] overflow-auto">
      <pre className="text-sm whitespace-pre-wrap font-mono">{textContent}</pre>
    </div>
  );
}

// Code Preview Component
function CodePreview({ fileData, fileName }: { fileData: string; fileName: string }) {
  const getCodeContent = () => {
    try {
      if (!fileData) {
        return 'No code content available';
      }
      
      // If data is a data URL, extract the base64 content
      if (fileData.startsWith('data:')) {
        const parts = fileData.split(',');
        if (parts.length < 2) {
          return 'Invalid data format';
        }
        const base64Data = parts[1];
        const text = atob(base64Data);
        return text || 'Empty file';
      }
      return fileData;
    } catch (err) {
      console.error('Error decoding code:', err);
      return 'Failed to load code content';
    }
  };

  const codeContent = getCodeContent();
  const extension = fileName.split('.').pop()?.toUpperCase() || 'Code';

  return (
    <div className="bg-secondary rounded-lg p-4 max-h-[600px] overflow-auto">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border">
        <span className="text-sm font-medium">{fileName}</span>
        <span className="text-xs text-muted-foreground ml-auto">{extension}</span>
      </div>
      <pre className="text-sm whitespace-pre-wrap font-mono">{codeContent}</pre>
    </div>
  );
}
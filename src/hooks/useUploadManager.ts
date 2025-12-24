import { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { UploadItem } from '@/types/fileSystem';

const MAX_CONCURRENT_UPLOADS = 3;
const UPLOAD_SPEED = 400000; // bytes per 100ms

export function useUploadManager(
  onUploadComplete: (name: string, size: number, data?: string) => void
) {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const uploadIntervals = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const processQueue = useCallback(() => {
    setUploads(prev => {
      const uploading = prev.filter(u => u.status === 'uploading').length;
      const pending = prev.filter(u => u.status === 'pending');
      const toStart = pending.slice(0, MAX_CONCURRENT_UPLOADS - uploading);

      if (toStart.length === 0) return prev;

      return prev.map(upload => {
        if (toStart.some(u => u.id === upload.id)) {
          return { ...upload, status: 'uploading' as const };
        }
        return upload;
      });
    });
  }, []);

  const simulateUpload = useCallback((uploadId: string) => {
    const interval = setInterval(() => {
      setUploads(prev => {
        const upload = prev.find(u => u.id === uploadId);
        if (!upload || upload.status !== 'uploading') {
          clearInterval(interval);
          uploadIntervals.current.delete(uploadId);
          return prev;
        }

        const newProgress = Math.min(100, upload.progress + (UPLOAD_SPEED / upload.size) * 100);
        
        if (newProgress >= 100) {
          clearInterval(interval);
          uploadIntervals.current.delete(uploadId);
          
          // Read file data immediately and pass to callback
          const reader = new FileReader();
          reader.onerror = () => {
            console.error('FileReader error');
            onUploadComplete(upload.name, upload.size, undefined);
          };
          reader.onload = (e) => {
            try {
              const fileData = e.target?.result as string;
              if (fileData && fileData.length > 0) {
                onUploadComplete(upload.name, upload.size, fileData);
              } else {
                console.error('Empty file data');
                onUploadComplete(upload.name, upload.size, undefined);
              }
            } catch (err) {
              console.error('Error processing file data:', err);
              onUploadComplete(upload.name, upload.size, undefined);
            }
          };
          
          try {
            reader.readAsDataURL(upload.file);
          } catch (err) {
            console.error('Error reading file:', err);
            onUploadComplete(upload.name, upload.size, undefined);
          }
          
          setTimeout(() => {
            setUploads(current => current.filter(u => u.id !== uploadId));
            processQueue();
          }, 500);

          return prev.map(u => 
            u.id === uploadId 
              ? { ...u, progress: 100, status: 'completed' as const }
              : u
          );
        }

        return prev.map(u => 
          u.id === uploadId 
            ? { ...u, progress: newProgress }
            : u
        );
      });
    }, 100);

    uploadIntervals.current.set(uploadId, interval);
  }, [onUploadComplete, processQueue]);

  const addUploads = useCallback((files: File[], targetFolderId: string) => {
    const newUploads: UploadItem[] = files.map(file => ({
      id: uuidv4(),
      file,
      name: file.name,
      size: file.size,
      progress: 0,
      status: 'pending',
      targetFolderId,
    }));

    setUploads(prev => [...prev, ...newUploads]);

    // Start processing after state update
    setTimeout(() => {
      setUploads(prev => {
        const uploading = prev.filter(u => u.status === 'uploading').length;
        const pending = prev.filter(u => u.status === 'pending');
        const toStart = pending.slice(0, MAX_CONCURRENT_UPLOADS - uploading);

        const updated = prev.map(upload => {
          if (toStart.some(u => u.id === upload.id)) {
            setTimeout(() => simulateUpload(upload.id), 0);
            return { ...upload, status: 'uploading' as const };
          }
          return upload;
        });

        return updated;
      });
    }, 0);
  }, [simulateUpload]);

  const pauseUpload = useCallback((uploadId: string) => {
    const interval = uploadIntervals.current.get(uploadId);
    if (interval) {
      clearInterval(interval);
      uploadIntervals.current.delete(uploadId);
    }

    setUploads(prev => 
      prev.map(u => 
        u.id === uploadId && u.status === 'uploading'
          ? { ...u, status: 'paused' as const }
          : u
      )
    );
  }, []);

  const resumeUpload = useCallback((uploadId: string) => {
    setUploads(prev => 
      prev.map(u => 
        u.id === uploadId && u.status === 'paused'
          ? { ...u, status: 'uploading' as const }
          : u
      )
    );

    setTimeout(() => simulateUpload(uploadId), 0);
  }, [simulateUpload]);

  const cancelUpload = useCallback((uploadId: string) => {
    const interval = uploadIntervals.current.get(uploadId);
    if (interval) {
      clearInterval(interval);
      uploadIntervals.current.delete(uploadId);
    }

    setUploads(prev => prev.filter(u => u.id !== uploadId));
    processQueue();
  }, [processQueue]);

  const cancelAllUploads = useCallback(() => {
    uploadIntervals.current.forEach(interval => clearInterval(interval));
    uploadIntervals.current.clear();
    setUploads([]);
  }, []);

  return {
    uploads,
    addUploads,
    pauseUpload,
    resumeUpload,
    cancelUpload,
    cancelAllUploads,
  };
}
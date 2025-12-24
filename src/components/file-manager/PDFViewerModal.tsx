import { useState, useEffect, useRef } from 'react';
import { FileNode } from '@/types/fileSystem';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker source for pdfjs - use npm package worker
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

interface PDFViewerModalProps {
  file: FileNode;
}

export function PDFViewerModal({ file }: PDFViewerModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadPdf = async () => {
      console.log('PDFViewerModal: loadPdf called, file.data exists:', !!file.data, 'length:', file.data?.length);
      
      if (!file.data) {
        console.error('PDFViewerModal: No file data available');
        setError('No PDF data available');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Validate that file.data is a proper data URL or PDF data
        let pdfData = file.data;
        console.log('PDFViewerModal: PDF data starts with:', pdfData.substring(0, 50));
        
        // If it's not a data URL and not starting with %PDF, it might be corrupted
        if (!pdfData.startsWith('data:') && !pdfData.startsWith('%PDF')) {
          console.error('PDFViewerModal: Invalid PDF data format');
          setError('Invalid PDF data format');
          setLoading(false);
          return;
        }

        console.log('PDFViewerModal: Starting PDF load...');
        
        // Load PDF from data URL
        const loadingTask = pdfjsLib.getDocument(pdfData);
        loadingTask.onPassword = () => {
          console.error('PDFViewerModal: PDF is password protected');
          setError('PDF is password protected');
          setLoading(false);
        };
        
        const pdf = await loadingTask.promise;
        console.log('PDFViewerModal: PDF loaded successfully, pages:', pdf.numPages);

        // Clear previous content
        if (canvasContainerRef.current) {
          canvasContainerRef.current.innerHTML = '';
        }

        // Render each page with proper error handling
        let successCount = 0;
        const maxPages = Math.min(pdf.numPages, 10);
        console.log('PDFViewerModal: Rendering up to', maxPages, 'pages');
        
        for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
          try {
            console.log('PDFViewerModal: Rendering page', pageNum);
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 1.5 });

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            
            if (!context) {
              console.error(`PDFViewerModal: Failed to get 2D context for page ${pageNum}`);
              continue;
            }

            canvas.height = viewport.height;
            canvas.width = viewport.width;
            canvas.style.display = 'block';
            canvas.style.margin = '1rem auto';
            canvas.style.border = '1px solid #e5e7eb';
            canvas.style.borderRadius = '0.5rem';
            canvas.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
            canvas.style.maxWidth = '100%';
            canvas.style.height = 'auto';
            
            console.log(`PDFViewerModal: Canvas created for page ${pageNum}, dimensions: ${viewport.width}x${viewport.height}`);
                                                                                                                                                                                                                                                                                                                                                                 
            const renderContext = {
              canvasContext: context,
              viewport: viewport,
              canvas: canvas,
            };

            await page.render(renderContext).promise;
            console.log('PDFViewerModal: Page render promise completed for page', pageNum);
            
            if (canvasContainerRef.current) {
              canvasContainerRef.current.appendChild(canvas);
              console.log('PDFViewerModal: Canvas appended to DOM for page', pageNum, 'Current children count:', canvasContainerRef.current.children.length);
            } else {
              console.error('PDFViewerModal: canvasContainerRef.current is null, cannot append canvas');
            }
            
            successCount++;
            console.log('PDFViewerModal: Page', pageNum, 'rendered successfully');
          } catch (pageErr) {
            console.error(`PDFViewerModal: Error rendering page ${pageNum}:`, pageErr);
          }
        }

        console.log('PDFViewerModal: Rendered', successCount, 'pages out of', maxPages);
        
        if (successCount === 0) {
          console.error('PDFViewerModal: No pages could be rendered');
          setError('No pages could be rendered from PDF');
          setLoading(false);
          return;
        }

        setLoading(false);
      } catch (err) {
        console.error('PDFViewerModal: Error loading PDF:', err);
        const errorMsg = err instanceof Error ? err.message : 'Failed to load PDF';
        
        // Check if it's a worker error
        if (errorMsg.includes('worker') || errorMsg.includes('fetch')) {
          setError('PDF worker failed to load. Try refreshing the page.');
        } else {
          setError(`PDF Error: ${errorMsg}`);
        }
        setLoading(false);
      }
    };

    loadPdf();
  }, [file.data]);

  console.log('PDFViewerModal: Rendering with loading=', loading, 'error=', error);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-muted-foreground mb-2">Loading PDF...</div>
          <p className="text-xs text-gray-500">File: {file.name}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-destructive gap-4">
        <div className="text-center">
          <p className="font-semibold mb-2">Error Loading PDF</p>
          <p className="text-sm">{error}</p>
        </div>
        {file.data && !error.includes('Invalid') && (
          <div className="w-full">
            <p className="text-xs text-gray-500 mb-2">Trying fallback viewer...</p>
            <iframe
              src={file.data}
              className="w-full h-80 border border-gray-300 rounded"
              title={file.name}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      ref={canvasContainerRef}
      className="w-full bg-secondary rounded-lg overflow-y-auto border border-border p-6 min-h-[400px]"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem'
      }}
    >
      {/* PDF pages will be rendered here as canvas elements */}
    </div>
  );
}

import React, { useRef, useState, useEffect } from 'react';
import { FileItem, FileType } from '../../types';

// Inform TypeScript about the pdfjsLib global variable from the CDN script
const pdfjsLib = (window as any).pdfjsLib;

// A dedicated component to render PDFs using pdf.js
const PdfViewer: React.FC<{ url: string }> = ({ url }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pdfjsLib) {
        setError('PDF Viewer library is not loaded.');
        setLoading(false);
        return;
    }
    const loadingTask = pdfjsLib.getDocument(url);
    loadingTask.promise.then((pdf: any) => {
      setPdfDoc(pdf);
      setTotalPages(pdf.numPages);
      setLoading(false);
    }).catch((err: Error) => {
      console.error("Error loading PDF:", err);
      setError('Failed to load PDF file.');
      setLoading(false);
    });
  }, [url]);

  useEffect(() => {
    if (!pdfDoc) return;

    pdfDoc.getPage(pageNum).then((page: any) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = canvas.getContext('2d');
      if (!context) return;
      
      const viewport = page.getViewport({ scale: 1.5 });
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };
      page.render(renderContext);
    });
  }, [pdfDoc, pageNum]);

  const handlePrevPage = () => setPageNum(prev => Math.max(prev - 1, 1));
  const handleNextPage = () => setPageNum(prev => Math.min(prev + 1, totalPages));
  
  if (loading) return <div className="text-center p-8 text-white">Loading PDF...</div>;
  if (error) return <div className="text-center p-8 text-red-500">{error}</div>;

  return (
    <div className="flex flex-col items-center w-full h-full">
      {totalPages > 1 && (
         <div className="flex items-center justify-center p-2 bg-gray-200 dark:bg-gray-700 rounded-md mb-2 z-10">
            <button onClick={handlePrevPage} disabled={pageNum <= 1} className="px-4 py-1 text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed">
              Previous
            </button>
            <span className="mx-4 text-sm text-gray-800 dark:text-gray-200">
              Page {pageNum} of {totalPages}
            </span>
            <button onClick={handleNextPage} disabled={pageNum >= totalPages} className="px-4 py-1 text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed">
              Next
            </button>
          </div>
      )}
      <div className="flex-1 overflow-auto">
         <canvas ref={canvasRef} />
      </div>
    </div>
  );
};


const ViewerModal: React.FC<{item: FileItem, onClose: () => void}> = ({ item, onClose }) => {
  const renderContent = () => {
    if (!item.url) {
      return (
        <div className="text-center p-8">
          <p className="text-lg text-gray-500">Preview not available for this file.</p>
        </div>
      );
    }
    switch (item.fileType) {
      case FileType.Image:
        return <img src={item.url} alt={item.name} className="max-h-full max-w-full object-contain" />;
      case FileType.Video:
        return (
          <video controls autoPlay className="max-h-full max-w-full">
            <source src={item.url} type={item.mime} />
            Your browser does not support the video tag.
          </video>
        );
      case FileType.PDF:
        return <PdfViewer url={item.url} />;
      default:
        return (
          <div className="text-center p-8 flex flex-col items-center justify-center">
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">Preview is not available for this file type.</p>
            <a href={item.url} download={item.name} className="mt-4 inline-block px-6 py-2 bg-primary text-white rounded-md hover:bg-primary-dark font-semibold">
              Download File
            </a>
          </div>
        );
    }
  };

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
        onClick={onClose}
    >
      <div 
        className="relative bg-white dark:bg-gray-900 rounded-lg w-full h-full max-w-6xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white truncate" title={item.name}>
            {item.name}
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
            <span className="sr-only">Close modal</span>
          </button>
        </div>
        <div className="flex-1 p-4 flex items-center justify-center overflow-auto bg-gray-100 dark:bg-gray-800">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default ViewerModal;

import React, { useState, useCallback } from 'react';
import { apiUploadFile } from '../../services/api';
import { UploadIcon } from '../ui/Icon';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete: () => void;
  folderId: number | null;
}

interface UploadProgress {
  file: File;
  progress: number;
  error?: string;
  status: 'uploading' | 'completed' | 'error';
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUploadComplete, folderId }) => {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;

    const newUploads: UploadProgress[] = Array.from(files).map(file => ({
      file,
      progress: 0,
      status: 'uploading',
    }));

    setUploads(prev => [...prev, ...newUploads]);

    newUploads.forEach(upload => {
      apiUploadFile(upload.file, folderId, (progress) => {
        setUploads(prev => prev.map(u => u.file === upload.file ? { ...u, progress } : u));
      }).then(() => {
        setUploads(prev => prev.map(u => u.file === upload.file ? { ...u, status: 'completed', progress: 100 } : u));
      }).catch(err => {
        setUploads(prev => prev.map(u => u.file === upload.file ? { ...u, status: 'error', error: err.message } : u));
      });
    });

  }, [folderId]);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleClose = () => {
    onUploadComplete();
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Upload Files</h2>
          <button onClick={handleClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">&times;</button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors
            ${isDragging ? 'border-primary bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-primary'}`}
          >
            <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Drag and drop files here, or
              <label htmlFor="file-upload" className="font-medium text-primary hover:text-primary-dark cursor-pointer"> click to browse</label>
            </p>
            <input id="file-upload" type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          </div>
          
          <div className="mt-6 space-y-4">
            {uploads.map((upload, index) => (
              <div key={index}>
                <div className="flex justify-between items-center text-sm">
                    <p className="truncate w-3/4" title={upload.file.name}>{upload.file.name}</p>
                    <p className={`${upload.status === 'error' ? 'text-red-500' : 'text-gray-500'}`}>
                        {upload.status === 'uploading' && `${upload.progress}%`}
                        {upload.status === 'completed' && 'Done'}
                        {upload.status === 'error' && 'Error'}
                    </p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1 dark:bg-gray-700">
                  <div className={`${upload.status === 'error' ? 'bg-red-500' : 'bg-green-500'} h-2 rounded-full`} style={{ width: `${upload.progress}%` }}></div>
                </div>
                 {upload.error && <p className="text-xs text-red-500 mt-1">{upload.error}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t dark:border-gray-700 text-right">
            <button onClick={handleClose} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark">Close</button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;

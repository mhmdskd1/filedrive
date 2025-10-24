import React, { useState, useEffect, useRef } from 'react';
import { FileItem, FileType } from '../../types';
import { FileIcon, ImageIcon, VideoIcon, DocumentIcon, ArchiveIcon } from '../ui/Icon';

interface FileCardProps {
  file: FileItem;
  isSelected: boolean;
  isRenaming: boolean;
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onDragStart: (e: React.DragEvent) => void;
  onRenameConfirm: (newName: string) => void;
  onRenameCancel: () => void;
}

const getFileIcon = (fileType: FileType) => {
  switch (fileType) {
    case FileType.Image:
      return ImageIcon;
    case FileType.Video:
      return VideoIcon;
    case FileType.Document:
      return DocumentIcon;
    case FileType.PDF:
        return DocumentIcon;
    case FileType.Archive:
      return ArchiveIcon;
    default:
      return FileIcon;
  }
};

const FileCard: React.FC<FileCardProps> = ({ file, isSelected, isRenaming, onClick, onDoubleClick, onContextMenu, onDragStart, onRenameConfirm, onRenameCancel }) => {
  const [name, setName] = useState(file.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const Icon = getFileIcon(file.fileType);

  useEffect(() => {
    // Reset internal name state if the file prop changes
    setName(file.name);
  }, [file.name]);

  useEffect(() => {
    if (isRenaming) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isRenaming]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onRenameConfirm(name);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onRenameCancel();
    }
  };

  const handleBlur = () => {
    onRenameConfirm(name);
  };

  return (
    <div
      draggable={!isRenaming}
      onDragStart={onDragStart}
      onClick={isRenaming ? undefined : onClick}
      onDoubleClick={isRenaming ? undefined : onDoubleClick}
      onContextMenu={isRenaming ? undefined : onContextMenu}
      className={`group relative flex flex-col items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-150 h-48
        ${isSelected ? 'bg-blue-100 dark:bg-blue-900 ring-2 ring-primary' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
    >
      <div className="flex-1 w-full flex items-center justify-center overflow-hidden">
        {file.thumbnailPath ? (
          <img src={file.thumbnailPath} alt={file.name} className="object-cover h-full w-full rounded-md pointer-events-none" />
        ) : (
          <Icon className="w-16 h-16 text-gray-500 dark:text-gray-400 pointer-events-none" />
        )}
      </div>
      <div className="w-full text-center mt-2">
        {isRenaming ? (
          <input
            ref={inputRef}
            type="text"
            value={name}
            onClick={e => e.stopPropagation()}
            onChange={e => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className="pointer-events-auto w-full text-center bg-transparent text-sm font-medium text-gray-800 dark:text-gray-200 border-b-2 border-primary outline-none"
          />
        ) : (
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate pointer-events-none" title={file.name}>
            {file.name}
          </p>
        )}
      </div>
    </div>
  );
};

export default FileCard;

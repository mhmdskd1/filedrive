import React, { useState, useEffect, useRef } from 'react';
import { FolderItem } from '../../types';
import { FolderIcon } from '../ui/Icon';

interface FolderCardProps {
  folder: FolderItem;
  isSelected: boolean;
  isRenaming: boolean;
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onDragStart: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onRenameConfirm: (newName: string) => void;
  onRenameCancel: () => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ folder, isSelected, isRenaming, onClick, onDoubleClick, onContextMenu, onDragStart, onDrop, onRenameConfirm, onRenameCancel }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [name, setName] = useState(folder.name);
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    // Reset internal name state if the folder prop changes (e.g., after a successful rename)
    setName(folder.name);
  }, [folder.name]);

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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    onDrop(e);
  };

  return (
    <div
      draggable={!isRenaming}
      onDragStart={onDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={isRenaming ? undefined : onClick}
      onDoubleClick={isRenaming ? undefined : onDoubleClick}
      onContextMenu={isRenaming ? undefined : onContextMenu}
      className={`group relative flex flex-col items-center justify-center p-2 rounded-lg cursor-pointer transition-all duration-150 h-48
        ${isSelected ? 'bg-blue-100 dark:bg-blue-900 ring-2 ring-primary' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'}
        ${isDragOver ? 'ring-2 ring-green-500' : ''}`}
    >
      <FolderIcon className="w-20 h-20 text-blue-400 dark:text-blue-500 mb-2 pointer-events-none" />
      <div className="w-full text-center">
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
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate pointer-events-none" title={folder.name}>
            {folder.name}
          </p>
        )}
      </div>
    </div>
  );
};

export default FolderCard;
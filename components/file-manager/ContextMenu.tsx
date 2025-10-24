import React from 'react';
import { FilesystemItem } from '../../types';
import { PencilIcon, TrashIcon, DownloadIcon } from '../ui/Icon';

interface ContextMenuProps {
  x: number;
  y: number;
  item: FilesystemItem;
  onClose: () => void;
  onStartRename: (item: FilesystemItem) => void;
  onDelete: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, item, onClose, onStartRename, onDelete }) => {
  
  const handleRenameClick = () => {
    onClose(); // Close menu first
    onStartRename(item);
  };
  
  const handleDeleteClick = () => {
    onClose();
    onDelete();
  };
  
  const handleDownloadClick = () => {
    onClose();
    if (item.type === 'file' && item.url) {
      const a = document.createElement('a');
      a.href = item.url;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div
      className="absolute z-30 w-48 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none"
      style={{ top: y, left: x }}
      role="menu"
      aria-orientation="vertical"
      aria-labelledby="menu-button"
    >
      <div className="py-1" role="none">
        <button
          onClick={handleRenameClick}
          className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
          role="menuitem"
        >
          <PencilIcon className="h-5 w-5 mr-3" />
          <span>Rename</span>
        </button>
        <button
          onClick={handleDeleteClick}
          className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
          role="menuitem"
        >
          <TrashIcon className="h-5 w-5 mr-3" />
          <span>Delete</span>
        </button>
        {/* Fix: Only show the download option for files that have a URL. */}
        {item.type === 'file' && item.url && (
          <button
            onClick={handleDownloadClick}
            className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            role="menuitem"
          >
            <DownloadIcon className="h-5 w-5 mr-3" />
            <span>Download</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ContextMenu;
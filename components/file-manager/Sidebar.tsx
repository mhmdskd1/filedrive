
import React from 'react';
import { FolderIcon, ImageIcon, VideoIcon, DocumentIcon, ArchiveIcon } from '../ui/Icon';
import { FileType } from '../../types';

interface SidebarProps {
    activeFilter: FileType | null;
    onFilterChange: (filter: FileType | null) => void;
    storage: { used: number, total: number };
}

const filters = [
    { type: FileType.Image, label: 'Images', icon: ImageIcon },
    { type: FileType.Video, label: 'Videos', icon: VideoIcon },
    { type: FileType.Document, label: 'Documents', icon: DocumentIcon },
    { type: FileType.Archive, label: 'Archives', icon: ArchiveIcon },
];

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

const Sidebar: React.FC<SidebarProps> = ({ activeFilter, onFilterChange, storage }) => {

  const storagePercent = storage.total > 0 ? (storage.used / storage.total) * 100 : 0;

  return (
    <aside className="w-64 bg-gray-50 dark:bg-gray-800 p-4 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
      <nav className="space-y-1">
        <button 
            onClick={() => onFilterChange(null)}
            className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md
            ${!activeFilter 
                ? 'text-white bg-primary' 
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`
            }
        >
          <FolderIcon className="h-5 w-5" />
          <span>My Drive</span>
        </button>
        {filters.map(filter => (
             <button 
                key={filter.type}
                onClick={() => onFilterChange(filter.type)}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md
                ${activeFilter === filter.type 
                    ? 'text-white bg-primary' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`
                }
            >
             <filter.icon className="h-5 w-5" />
             <span>{filter.label}</span>
           </button>
        ))}
      </nav>

      <div className="mt-auto">
        <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Storage</h3>
        <div className="mt-2 px-3">
            <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                <div className="bg-primary h-2 rounded-full" style={{width: `${storagePercent}%`}}></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">{formatBytes(storage.used)} of {formatBytes(storage.total)} used</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

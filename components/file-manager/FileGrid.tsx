import React, { useState } from 'react';
import { FilesystemItem, FileItem, FolderItem } from '../../types';
import FileCard from './FileCard';
import FolderCard from './FolderCard';

interface FileGridProps {
  items: FilesystemItem[];
  selectedItems: Set<number>;
  setSelectedItems: React.Dispatch<React.SetStateAction<Set<number>>>;
  onItemDoubleClick: (item: FilesystemItem) => void;
  onContextMenu: (e: React.MouseEvent, item: FilesystemItem) => void;
  onItemDrop: (e: React.DragEvent, targetFolder: FolderItem) => void;
  renamingItem: FilesystemItem | null;
  onRenameConfirm: (newName: string) => void;
  onRenameCancel: () => void;
}

const FileGrid: React.FC<FileGridProps> = ({ items, selectedItems, setSelectedItems, onItemDoubleClick, onContextMenu, onItemDrop, renamingItem, onRenameConfirm, onRenameCancel }) => {
  const [lastSelectedItem, setLastSelectedItem] = useState<number | null>(null);

  const folders = items.filter((item): item is FolderItem => item.type === 'folder');
  const files = items.filter((item): item is FileItem => item.type === 'file');

  const handleSelect = (e: React.MouseEvent, item: FilesystemItem) => {
    e.stopPropagation(); // Prevent grid click from clearing selection
    const newSelected = new Set(selectedItems);
    if (e.ctrlKey || e.metaKey) {
      if (newSelected.has(item.id)) {
        newSelected.delete(item.id);
      } else {
        newSelected.add(item.id);
      }
    } else if (e.shiftKey && lastSelectedItem !== null) {
      const allItemIds = items.map(i => i.id);
      const lastIndex = allItemIds.indexOf(lastSelectedItem);
      const currentIndex = allItemIds.indexOf(item.id);
      const start = Math.min(lastIndex, currentIndex);
      const end = Math.max(lastIndex, currentIndex);
      for (let i = start; i <= end; i++) {
        newSelected.add(allItemIds[i]);
      }
    } else {
      newSelected.clear();
      newSelected.add(item.id);
    }
    setSelectedItems(newSelected);
    setLastSelectedItem(item.id);
  };

  const handleDragStart = (e: React.DragEvent, item: FilesystemItem) => {
    // If the dragged item is part of the selection, drag all selected items.
    // Otherwise, just drag the single item.
    const itemsToDrag = selectedItems.has(item.id) ? Array.from(selectedItems) : [item.id];
    e.dataTransfer.setData('application/json', JSON.stringify(itemsToDrag));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="flex-1" onClick={() => setSelectedItems(new Set())}>
      {folders.length > 0 && (
        <>
          <h2 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2">Folders</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 mb-6">
            {folders.map(item => (
              <FolderCard
                key={item.id}
                folder={item}
                isSelected={selectedItems.has(item.id)}
                isRenaming={renamingItem?.id === item.id}
                onClick={(e) => handleSelect(e, item)}
                onDoubleClick={() => onItemDoubleClick(item)}
                onContextMenu={(e) => onContextMenu(e, item)}
                onDragStart={(e) => handleDragStart(e, item)}
                onDrop={(e) => onItemDrop(e, item)}
                onRenameConfirm={onRenameConfirm}
                onRenameCancel={onRenameCancel}
              />
            ))}
          </div>
        </>
      )}
      {files.length > 0 && (
         <>
          <h2 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2">Files</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {files.map(item => (
              <FileCard
                key={item.id}
                file={item}
                isSelected={selectedItems.has(item.id)}
                isRenaming={renamingItem?.id === item.id}
                onClick={(e) => handleSelect(e, item)}
                onDoubleClick={() => onItemDoubleClick(item)}
                onContextMenu={(e) => onContextMenu(e, item)}
                onDragStart={(e) => handleDragStart(e, item)}
                onRenameConfirm={onRenameConfirm}
                onRenameCancel={onRenameCancel}
              />
            ))}
          </div>
         </>
      )}
      {items.length === 0 && (
        <div className="text-center text-gray-500 py-16">
          <p>This folder is empty.</p>
          <p className="text-sm mt-2">You can upload files or create a new folder.</p>
        </div>
      )}
    </div>
  );
};

export default FileGrid;
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FilesystemItem, FileItem, FolderItem, ContextMenuState, FileType } from '../../types';
import {
  apiFetchItems,
  apiCreateFolder,
  apiRenameItem,
  apiDeleteItems,
  apiMoveItems,
  apiGetFolderPath,
  apiGetStorageUsage,
} from '../../services/api';
import Sidebar from './Sidebar';
import Header from './Header';
import FileGrid from './FileGrid';
import ContextMenu from './ContextMenu';
import UploadModal from '../modals/UploadModal';
import NewFolderModal from '../modals/NewFolderModal';
import SettingsModal from '../modals/SettingsModal';
import ViewerModal from '../modals/ViewerModal';
import { useAuth } from '../../contexts/AuthContext';

interface FileManagerViewProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const FileManagerView: React.FC<FileManagerViewProps> = ({ theme, onToggleTheme }) => {
  const { user, logout } = useAuth();
  const [items, setItems] = useState<FilesystemItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
  const [folderPath, setFolderPath] = useState<FolderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [isNewFolderModalOpen, setNewFolderModalOpen] = useState(false);
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  const [viewingItem, setViewingItem] = useState<FileItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FileType | null>(null);
  const [storage, setStorage] = useState({ used: 0, total: 0 });
  const [renamingItem, setRenamingItem] = useState<FilesystemItem | null>(null);


  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSelectedItems(new Set());
    try {
      const [fetchedItems, path, storageUsage] = await Promise.all([
        apiFetchItems(currentFolderId),
        apiGetFolderPath(currentFolderId),
        apiGetStorageUsage(),
      ]);
      setItems(fetchedItems);
      setFolderPath(path);
      setStorage(storageUsage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch files.');
    } finally {
      setIsLoading(false);
    }
  }, [currentFolderId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleItemDoubleClick = (item: FilesystemItem) => {
    if (item.type === 'folder') {
      setCurrentFolderId(item.id);
    } else {
      setViewingItem(item as FileItem);
    }
  };

  const handleCreateFolder = async (folderName: string) => {
    try {
      await apiCreateFolder(folderName, currentFolderId);
      setNewFolderModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not create folder.');
    }
  };

  const handleStartRename = (item: FilesystemItem) => {
    setRenamingItem(item);
  };

  const handleRenameConfirm = async (newName: string) => {
    if (!renamingItem || newName.trim() === '' || newName === renamingItem.name) {
      setRenamingItem(null);
      return;
    }
    try {
      await apiRenameItem(renamingItem, newName.trim());
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not rename item.');
    } finally {
      setRenamingItem(null);
    }
  };
  
  const handleRenameCancel = () => {
    setRenamingItem(null);
  };
  
  const handleDelete = async () => {
    if (selectedItems.size === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedItems.size} item(s)?`)) {
        try {
            await apiDeleteItems(Array.from(selectedItems));
            fetchData();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Could not delete items.');
        }
    }
  };

  const handleItemDrop = async (e: React.DragEvent, targetFolder: FolderItem) => {
    const itemIdsToMove = JSON.parse(e.dataTransfer.getData('application/json')) as number[];
    if (itemIdsToMove.includes(targetFolder.id)) return; // Can't drop a folder into itself
    try {
      await apiMoveItems(itemIdsToMove, targetFolder.id);
      fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not move items.');
    }
  };

  const handleContextMenu = (e: React.MouseEvent, item: FilesystemItem) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedItems.has(item.id)) {
      setSelectedItems(new Set([item.id]));
    }
    setContextMenu({ x: e.clientX, y: e.clientY, item });
  };
  
  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  useEffect(() => {
    window.addEventListener('click', closeContextMenu);
    return () => window.removeEventListener('click', closeContextMenu);
  }, [closeContextMenu]);


  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      if (!activeFilter) return matchesSearch;
      if (item.type === 'folder') return matchesSearch; // Show folders regardless of filter
      const matchesFilter = item.fileType === activeFilter;
      return matchesSearch && matchesFilter;
    });
  }, [items, searchQuery, activeFilter]);

  if (!user) return null;

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Sidebar 
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        storage={storage}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header
          user={user}
          onLogout={logout}
          onUploadClick={() => setUploadModalOpen(true)}
          onNewFolderClick={() => setNewFolderModalOpen(true)}
          onSettingsClick={() => setSettingsModalOpen(true)}
          onSearch={setSearchQuery}
          folderPath={folderPath}
          onPathChange={setCurrentFolderId}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
        <div className="flex-1 p-4 overflow-y-auto">
          {isLoading && <p>Loading...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {!isLoading && !error && (
            <FileGrid
              items={filteredItems}
              selectedItems={selectedItems}
              setSelectedItems={setSelectedItems}
              onItemDoubleClick={handleItemDoubleClick}
              onContextMenu={handleContextMenu}
              onItemDrop={handleItemDrop}
              renamingItem={renamingItem}
              onRenameConfirm={handleRenameConfirm}
              onRenameCancel={handleRenameCancel}
            />
          )}
        </div>
      </main>

      {contextMenu && (
        <ContextMenu
          {...contextMenu}
          onClose={closeContextMenu}
          onStartRename={handleStartRename}
          onDelete={handleDelete}
        />
      )}
      <UploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadComplete={fetchData}
        folderId={currentFolderId}
      />
      <NewFolderModal
        isOpen={isNewFolderModalOpen}
        onClose={() => setNewFolderModalOpen(false)}
        onCreate={handleCreateFolder}
      />
      <SettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
      />
      {viewingItem && (
        <ViewerModal 
            item={viewingItem}
            onClose={() => setViewingItem(null)}
        />
      )}
    </div>
  );
};

export default FileManagerView;
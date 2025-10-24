import React, { useState } from 'react';
import { User, FolderItem } from '../../types';
import { SearchIcon, UploadIcon, PlusIcon, SettingsIcon, LogoutIcon, HomeIcon, ChevronRightIcon, SunIcon, MoonIcon } from '../ui/Icon';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onUploadClick: () => void;
  onNewFolderClick: () => void;
  onSettingsClick: () => void;
  onSearch: (query: string) => void;
  folderPath: FolderItem[];
  onPathChange: (folderId: number | null) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  onUploadClick,
  onNewFolderClick,
  onSettingsClick,
  onSearch,
  folderPath,
  onPathChange,
  theme,
  onToggleTheme
}) => {
  const [isUserMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between flex-shrink-0">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm">
        <button onClick={() => onPathChange(null)} className="text-gray-500 hover:text-primary">
            <HomeIcon className="h-5 w-5" />
        </button>
        {folderPath.map(folder => (
            <React.Fragment key={folder.id}>
                <ChevronRightIcon className="h-4 w-4 mx-1 text-gray-400" />
                <button onClick={() => onPathChange(folder.id)} className="text-gray-600 dark:text-gray-300 hover:text-primary">
                    {folder.name}
                </button>
            </React.Fragment>
        ))}
      </div>

      <div className="flex items-center space-x-4">
        {/* Search Bar */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search files..."
            onChange={(e) => onSearch(e.target.value)}
            className="w-64 pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        {/* Action Buttons */}
        <button
          onClick={onUploadClick}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark"
        >
          <UploadIcon className="h-5 w-5" />
          <span>Upload</span>
        </button>
        <button
          onClick={onNewFolderClick}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
        >
          <PlusIcon className="h-5 w-5" />
          <span>New Folder</span>
        </button>

        {/* User Menu */}
        <div className="relative">
          <button onClick={() => setUserMenuOpen(!isUserMenuOpen)} className="flex items-center space-x-2">
            <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <span className="hidden md:inline">{user.username}</span>
          </button>
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-20">
               <button
                onClick={() => { onToggleTheme(); setUserMenuOpen(false); }}
                className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {theme === 'light' ? <MoonIcon className="h-5 w-5 mr-3" /> : <SunIcon className="h-5 w-5 mr-3" />}
                <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
              <button
                onClick={() => { onSettingsClick(); setUserMenuOpen(false); }}
                className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <SettingsIcon className="h-5 w-5 mr-3" />
                Settings
              </button>
              <button
                onClick={() => { onLogout(); setUserMenuOpen(false); }}
                className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <LogoutIcon className="h-5 w-5 mr-3" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
import React, { useState } from 'react';
import { apiChangePassword, apiGetAllFilesForBackup } from '../../services/api';

// The JSZip library is loaded from a CDN in index.html
declare const JSZip: any;

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Backup state
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupError, setBackupError] = useState('');

  if (!isOpen) return null;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords don't match.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await apiChangePassword(currentPassword, newPassword);
      setPasswordSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleBackup = async () => {
    setBackupError('');
    setIsBackingUp(true);
    try {
      const filesToBackup = await apiGetAllFilesForBackup();
      if (typeof JSZip === 'undefined') {
        throw new Error('JSZip library is not loaded. Cannot create backup.');
      }
      const zip = new JSZip();

      // We can only back up files with a valid, fetchable URL (like blob URLs or external links)
      const fetchableFiles = filesToBackup.filter(file => file.url && file.url !== '#');

      const promises = fetchableFiles.map(file =>
        fetch(file.url!)
          .then(response => {
            if (!response.ok) {
              throw new Error(`Failed to fetch ${file.name}`);
            }
            return response.blob();
          })
          .then(blob => {
            zip.file(file.name, blob);
          })
          .catch(err => {
            console.error(`Could not back up file: ${file.name}`, err);
            // We can decide to either fail the whole backup or just skip this file.
            // For now, we'll just log the error and continue.
          })
      );

      await Promise.all(promises);
      
      const content = await zip.generateAsync({ type: 'blob' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `file_manager_backup_${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (err) {
      setBackupError(err instanceof Error ? err.message : 'Failed to create backup.');
    } finally {
      setIsBackingUp(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">&times;</button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          {/* Change Password Section */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Change Password</h3>
            <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700" />
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700" />
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700" />
              </div>
              {passwordError && <p className="text-sm text-red-500">{passwordError}</p>}
              {passwordSuccess && <p className="text-sm text-green-500">{passwordSuccess}</p>}
              <button type="submit" disabled={isChangingPassword} className="w-full px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark disabled:bg-gray-400">
                {isChangingPassword ? 'Saving...' : 'Save Password'}
              </button>
            </form>
          </div>

          {/* Backup Section */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Backup</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Create a .zip archive of all your uploaded files. This may take a few moments depending on the total size.
            </p>
            {backupError && <p className="text-sm text-red-500 mt-2">{backupError}</p>}
            <button onClick={handleBackup} disabled={isBackingUp} className="mt-4 w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400">
              {isBackingUp ? 'Creating Backup...' : 'Create & Download Backup'}
            </button>
          </div>

        </div>
        
        <div className="p-4 border-t dark:border-gray-700 text-right flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

import { User, FileItem, FolderItem, FilesystemItem, FileType } from '../types';

// --- Mock Database ---

// Fix: Explicitly define the type for the mock database to prevent type inference issues.
interface DB {
  users: (User & { password: string })[];
  folders: FolderItem[];
  files: FileItem[];
}

let db: DB = {
  users: [
    { id: 1, username: 'demo', password: 'password', email: 'demo@example.com' },
  ],
  folders: [
    { id: 1, type: 'folder', name: 'Documents', createdAt: new Date().toISOString(), parentId: null },
    { id: 2, type: 'folder', name: 'Photos', createdAt: new Date().toISOString(), parentId: null },
    { id: 3, type: 'folder', name: 'Vacation 2023', createdAt: new Date().toISOString(), parentId: 2 },
  ],
  files: [
    { id: 101, type: 'file', name: 'report.pdf', mime: 'application/pdf', size: 123456, createdAt: new Date().toISOString(), fileType: FileType.PDF, folderId: 1, url: '#' },
    { id: 102, type: 'file', name: 'archive.zip', mime: 'application/zip', size: 543210, createdAt: new Date().toISOString(), fileType: FileType.Archive, folderId: 1, url: '#' },
    { id: 103, type: 'file', name: 'beach.jpg', mime: 'image/jpeg', size: 234567, createdAt: new Date().toISOString(), fileType: FileType.Image, folderId: 3, url: 'https://via.placeholder.com/800x600.png/0077be?text=beach.jpg', thumbnailPath: 'https://via.placeholder.com/150' },
    { id: 104, type: 'file', name: 'sunset.mp4', mime: 'video/mp4', size: 9876543, createdAt: new Date().toISOString(), fileType: FileType.Video, folderId: 3, url: '#', thumbnailPath: 'https://via.placeholder.com/150' },
    { id: 105, type: 'file', name: 'notes.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 45678, createdAt: new Date().toISOString(), fileType: FileType.Document, folderId: null, url: '#' },
  ],
};

const DB_KEY = 'fileManagerDb';

/**
 * Creates a storable version of the database by stripping out large, temporary data URLs.
 * This prevents localStorage from exceeding its quota.
 */
const getStorableDb = (): DB => {
  // Create a deep copy to avoid modifying the runtime db object.
  const dbToStore: DB = JSON.parse(JSON.stringify(db));
  
  // Strip out large data URLs before saving.
  dbToStore.files = dbToStore.files.map((file: FileItem) => {
    // Reset URL and thumbnail if they are temporary data URLs.
    if (file.url && (file.url.startsWith('blob:') || file.url.startsWith('data:'))) {
        file.url = undefined;
    }
    if (file.thumbnailPath && (file.thumbnailPath.startsWith('blob:') || file.thumbnailPath.startsWith('data:'))) {
        file.thumbnailPath = undefined;
    }
    return file;
  });

  return dbToStore;
};

const saveDb = () => {
  try {
    // Use the helper function to get a clean, storable version of the DB.
    localStorage.setItem(DB_KEY, JSON.stringify(getStorableDb()));
  } catch (e) {
    console.error("Failed to save to localStorage", e);
  }
};


const loadDb = () => {
  try {
    const storedDb = localStorage.getItem(DB_KEY);
    if (storedDb) {
      db = JSON.parse(storedDb);
    } else {
      saveDb();
    }
  } catch (e) {
    console.error("Failed to load from localStorage", e);
    saveDb(); // save default if parsing fails
  }
};

loadDb();

const getNextId = (collection: 'files' | 'folders') => {
  if (!db[collection] || db[collection].length === 0) {
    return collection === 'files' ? 101 : 1;
  }
  const ids = db[collection].map(item => item.id);
  return Math.max(...ids) + 1;
};

// --- API Functions ---

const simulateDelay = (delay = 500) => new Promise(res => setTimeout(res, delay));

export const apiLogin = async (username: string, password: string): Promise<User> => {
  await simulateDelay();
  const user = db.users.find(u => u.username === username && u.password === password);
  if (user) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  throw new Error('Invalid username or password.');
};

export const apiFetchItems = async (folderId: number | null): Promise<FilesystemItem[]> => {
  await simulateDelay();
  const folders = db.folders.filter(f => f.parentId === folderId);
  const files = db.files.filter(f => f.folderId === folderId);
  return [...folders, ...files].sort((a, b) => a.name.localeCompare(b.name));
};

export const apiCreateFolder = async (folderName: string, parentId: number | null): Promise<FolderItem> => {
  await simulateDelay(200);
  const newFolder: FolderItem = {
    id: getNextId('folders'),
    type: 'folder',
    name: folderName,
    createdAt: new Date().toISOString(),
    parentId: parentId,
  };
  db.folders.push(newFolder);
  saveDb();
  return newFolder;
};

export const apiRenameItem = async (item: FilesystemItem, newName: string): Promise<FilesystemItem> => {
  await simulateDelay(200);
  if (item.type === 'folder') {
    const folder = db.folders.find(f => f.id === item.id);
    if (folder) {
      folder.name = newName;
      saveDb();
      return folder;
    }
  } else {
    const file = db.files.find(f => f.id === item.id);
    if (file) {
      file.name = newName;
      saveDb();
      return file;
    }
  }
  throw new Error('Item not found.');
};

export const apiDeleteItems = async (itemIds: number[]): Promise<void> => {
  await simulateDelay();

  // Helper function to find all descendant IDs (files and folders)
  const getAllDescendantIds = (folderId: number): Set<number> => {
    const descendants = new Set<number>();
    const queue: number[] = [folderId];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      
      // Find subfolders
      db.folders.forEach(folder => {
        if (folder.parentId === currentId) {
          descendants.add(folder.id);
          queue.push(folder.id);
        }
      });

      // Find files in folder
      db.files.forEach(file => {
        if (file.folderId === currentId) {
          descendants.add(file.id);
        }
      });
    }
    return descendants;
  };

  const allIdsToDelete = new Set<number>(itemIds);

  // For each folder selected for deletion, find all of its children
  itemIds.forEach(id => {
    const isFolder = db.folders.some(f => f.id === id);
    if (isFolder) {
      const descendantIds = getAllDescendantIds(id);
      descendantIds.forEach(descId => allIdsToDelete.add(descId));
    }
  });

  // Perform the actual deletion by filtering the database arrays
  db.files = db.files.filter(file => !allIdsToDelete.has(file.id));
  db.folders = db.folders.filter(folder => !allIdsToDelete.has(folder.id));
  
  saveDb();
};


export const apiMoveItems = async (itemIds: number[], targetFolderId: number | null): Promise<void> => {
    await simulateDelay();
    itemIds.forEach(id => {
        const folder = db.folders.find(f => f.id === id);
        if (folder) {
            folder.parentId = targetFolderId;
        } else {
            const file = db.files.find(f => f.id === id);
            if (file) {
                file.folderId = targetFolderId;
            }
        }
    });
    saveDb();
};

export const apiGetFolderPath = async (folderId: number | null): Promise<FolderItem[]> => {
  await simulateDelay(100);
  if (folderId === null) return [];
  const path: FolderItem[] = [];
  let currentId: number | null = folderId;
  while (currentId !== null) {
    const folder = db.folders.find(f => f.id === currentId);
    if (folder) {
      path.unshift(folder);
      currentId = folder.parentId;
    } else {
      break;
    }
  }
  return path;
};

export const apiGetStorageUsage = async (): Promise<{ used: number; total: number }> => {
  await simulateDelay(50);
  const used = db.files.reduce((acc, file) => acc + file.size, 0);
  return { used, total: 5 * 1024 * 1024 * 1024 }; // 5 GB total
};

const getFileType = (mime: string, name: string): FileType => {
    if (mime.startsWith('image/')) return FileType.Image;
    if (mime.startsWith('video/')) return FileType.Video;
    if (mime === 'application/pdf') return FileType.PDF;
    if (mime.startsWith('application/vnd.openxmlformats-officedocument') || mime.startsWith('application/msword') || mime.startsWith('text/')) return FileType.Document;
    const extension = name.split('.').pop()?.toLowerCase();
    if (extension && ['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) return FileType.Archive;
    return FileType.Other;
}

export const apiUploadFile = (file: File, folderId: number | null, onProgress: (progress: number) => void): Promise<FileItem> => {
  return new Promise((resolve, reject) => {
    try {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        if (progress <= 100) {
          onProgress(progress);
        }
        if (progress >= 100) {
          clearInterval(interval);
          const fileReader = new FileReader();
          fileReader.onload = (e) => {
              const newFile: FileItem = {
                  id: getNextId('files'),
                  type: 'file',
                  name: file.name,
                  mime: file.type,
                  size: file.size,
                  createdAt: new Date().toISOString(),
                  fileType: getFileType(file.type, file.name),
                  folderId: folderId,
                  url: e.target?.result as string, // Use blob URL for preview
                  thumbnailPath: file.type.startsWith('image/') ? e.target?.result as string : undefined,
              };
              db.files.push(newFile);
              saveDb();
              resolve(newFile);
          };
          fileReader.onerror = () => reject(new Error('Failed to read file for preview.'));
          fileReader.readAsDataURL(file);
        }
      }, 100);
    } catch (err) {
      reject(err);
    }
  });
};

export const apiChangePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
  await simulateDelay();
  const user = db.users[0];
  if (user.password !== currentPassword) {
    throw new Error('Incorrect current password.');
  }
  user.password = newPassword;
  saveDb();
};

export const apiGetAllFilesForBackup = async (): Promise<FileItem[]> => {
    await simulateDelay();
    return [...db.files];
};
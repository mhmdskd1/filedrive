
export interface User {
  id: number;
  username: string;
  email?: string;
}

export enum FileType {
  Image = 'image',
  Video = 'video',
  PDF = 'pdf',
  Archive = 'archive',
  Document = 'document',
  Other = 'other',
}

export interface FileItem {
  id: number;
  type: 'file';
  name: string;
  mime: string;
  size: number;
  createdAt: string;
  thumbnailPath?: string;
  url?: string; // Link to the full file for previewing
  fileType: FileType;
  folderId: number | null;
}

export interface FolderItem {
  id: number;
  type: 'folder';
  name:string;
  createdAt: string;
  parentId: number | null;
}

export type FilesystemItem = FileItem | FolderItem;

export interface ContextMenuState {
  x: number;
  y: number;
  item: FilesystemItem;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  folderId?: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string;
  color: string;
  createdAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  count: number;
}

export type ViewMode = 'all' | 'pinned' | 'archived' | 'folder' | 'tag';

export interface SearchFilters {
  query: string;
  tags: string[];
  folderId?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface NotesContextType {
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  selectedNote: Note | null;
  viewMode: ViewMode;
  searchFilters: SearchFilters;
  createNote: (note: Partial<Note>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (note: Note | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setSearchFilters: (filters: Partial<SearchFilters>) => void;
  createFolder: (folder: Partial<Folder>) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  pinNote: (id: string) => void;
  archiveNote: (id: string) => void;
}
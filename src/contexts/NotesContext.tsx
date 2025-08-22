import React, { createContext, useContext, useState, useEffect } from 'react';
import { Note, Folder, Tag, ViewMode, SearchFilters, NotesContextType } from '../types';
import { generateId, saveToStorage, loadFromStorage } from '../utils/storage';

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
};

interface NotesProviderProps {
  children: React.ReactNode;
}

export const NotesProvider: React.FC<NotesProviderProps> = ({ children }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    query: '',
    tags: [],
  });

  // Load data from storage on mount
  useEffect(() => {
    const savedNotes = loadFromStorage<Note[]>('notes', []);
    const savedFolders = loadFromStorage<Folder[]>('folders', []);
    const savedTags = loadFromStorage<Tag[]>('tags', []);
    
    setNotes(savedNotes);
    setFolders(savedFolders);
    setTags(savedTags);
  }, []);

  // Save to storage whenever data changes
  useEffect(() => {
    saveToStorage('notes', notes);
  }, [notes]);

  useEffect(() => {
    saveToStorage('folders', folders);
  }, [folders]);

  useEffect(() => {
    saveToStorage('tags', tags);
  }, [tags]);

  // Update tags count whenever notes change
  useEffect(() => {
    const tagCounts = new Map<string, number>();
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });

    setTags(prevTags => {
      return prevTags.map(tag => ({
        ...tag,
        count: tagCounts.get(tag.name) || 0,
      }));
    });
  }, [notes]);

  const createNote = (noteData: Partial<Note>) => {
    const newNote: Note = {
      id: generateId(),
      title: noteData.title || 'Untitled',
      content: noteData.content || '',
      tags: noteData.tags || [],
      folderId: noteData.folderId,
      isPinned: false,
      isArchived: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...noteData,
    };

    setNotes(prev => [newNote, ...prev]);
    setSelectedNote(newNote);

    // Update tags
    newNote.tags.forEach(tagName => {
      if (!tags.find(tag => tag.name === tagName)) {
        const newTag: Tag = {
          id: generateId(),
          name: tagName,
          color: getRandomTagColor(),
          count: 1,
        };
        setTags(prev => [...prev, newTag]);
      }
    });
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(note => 
      note.id === id 
        ? { ...note, ...updates, updatedAt: new Date() }
        : note
    ));

    if (selectedNote?.id === id) {
      setSelectedNote(prev => prev ? { ...prev, ...updates, updatedAt: new Date() } : null);
    }

    // Update tags if they changed
    if (updates.tags) {
      updates.tags.forEach(tagName => {
        if (!tags.find(tag => tag.name === tagName)) {
          const newTag: Tag = {
            id: generateId(),
            name: tagName,
            color: getRandomTagColor(),
            count: 1,
          };
          setTags(prev => [...prev, newTag]);
        }
      });
    }
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(note => note.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
    }
  };

  const selectNote = (note: Note | null) => {
    setSelectedNote(note);
  };

  const createFolder = (folderData: Partial<Folder>) => {
    const newFolder: Folder = {
      id: generateId(),
      name: folderData.name || 'New Folder',
      parentId: folderData.parentId,
      color: folderData.color || getRandomFolderColor(),
      createdAt: new Date(),
    };

    setFolders(prev => [...prev, newFolder]);
  };

  const updateFolder = (id: string, updates: Partial<Folder>) => {
    setFolders(prev => prev.map(folder => 
      folder.id === id ? { ...folder, ...updates } : folder
    ));
  };

  const deleteFolder = (id: string) => {
    // Move notes from deleted folder to root
    setNotes(prev => prev.map(note => 
      note.folderId === id ? { ...note, folderId: undefined } : note
    ));
    
    setFolders(prev => prev.filter(folder => folder.id !== id));
  };

  const pinNote = (id: string) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, isPinned: !note.isPinned } : note
    ));
  };

  const archiveNote = (id: string) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, isArchived: !note.isArchived } : note
    ));
  };

  const value: NotesContextType = {
    notes,
    folders,
    tags,
    selectedNote,
    viewMode,
    searchFilters,
    createNote,
    updateNote,
    deleteNote,
    selectNote,
    setViewMode,
    setSearchFilters,
    createFolder,
    updateFolder,
    deleteFolder,
    pinNote,
    archiveNote,
  };

  return (
    <NotesContext.Provider value={value}>
      {children}
    </NotesContext.Provider>
  );
};

const getRandomTagColor = () => {
  const colors = [
    '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16',
    '#22C55E', '#10B981', '#14B8A6', '#06B6D4', '#3B82F6',
    '#6366F1', '#8B5CF6', '#A855F7', '#D946EF', '#EC4899'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const getRandomFolderColor = () => {
  const colors = [
    '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444',
    '#14B8A6', '#6366F1', '#F97316', '#22C55E', '#06B6D4'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};
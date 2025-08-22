import React from 'react';
import { Menu, Search, Plus, ArrowLeft } from 'lucide-react';
import { useNotes } from '../../contexts/NotesContext';
import { MobileView } from '../MobileApp';

interface MobileHeaderProps {
  currentView: MobileView;
  onMenuClick: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  currentView,
  onMenuClick
}) => {
  const { selectedNote, createNote, selectNote } = useNotes();

  const getTitle = () => {
    if (selectedNote) return selectedNote.title;
    
    switch (currentView) {
      case 'notes': return 'Notes';
      case 'search': return 'Search';
      case 'folders': return 'Folders';
      case 'settings': return 'Settings';
      default: return 'Notes';
    }
  };

  const handleNewNote = () => {
    createNote({
      title: 'New Note',
      content: '',
      tags: [],
    });
  };

  const handleBack = () => {
    if (selectedNote) {
      selectNote(null);
    }
  };

  return (
    <header className="bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {selectedNote ? (
          <button
            onClick={handleBack}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </button>
        ) : (
          <button
            onClick={onMenuClick}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </button>
        )}

        {/* ✅ Logo added here */}
        <img
          src="/logo.jpg"
          alt="App Logo"
          className="w-7 h-7 rounded-md"
        />

        <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">
          {getTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {!selectedNote && currentView === 'notes' && (
          <button
            onClick={handleNewNote}
            className="p-2 rounded-full bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
          >
            <Plus className="w-5 h-5 text-white dark:text-black" />
          </button>
        )}
      </div>
    </header>
  );
};

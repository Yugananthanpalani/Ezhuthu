import React, { useState } from 'react';
import { 
  FileText, 
  Pin, 
  Archive, 
  Folder, 
  Tag, 
  Plus, 
  ChevronRight,
  ChevronDown,
  Search,
  Sun,
  Moon
} from 'lucide-react';
import { useNotes } from '../contexts/NotesContext';
import { useTheme } from '../contexts/ThemeContext';
import { Folder as FolderType, Tag as TagType } from '../types';

export const Sidebar: React.FC = () => {
  const { 
    notes, 
    folders, 
    tags, 
    viewMode, 
    setViewMode, 
    createNote, 
    createFolder,
    searchFilters,
    setSearchFilters 
  } = useNotes();
  const { theme, toggleTheme } = useTheme();
  
  const [expandedSections, setExpandedSections] = useState({
    folders: true,
    tags: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const allNotesCount = notes.filter(note => !note.isArchived).length;
  const pinnedNotesCount = notes.filter(note => note.isPinned && !note.isArchived).length;
  const archivedNotesCount = notes.filter(note => note.isArchived).length;

  const handleNewNote = () => {
    createNote({
      title: 'Untitled',
      content: '',
      tags: [],
    });
  };

  const handleNewFolder = () => {
    const name = prompt('Folder name:');
    if (name) {
      createFolder({ name });
    }
  };

  return (
    <div className="w-64 h-full bg-white/10 dark:bg-gray-900/10 backdrop-blur-lg border-r border-white/20 dark:border-gray-800/20 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10 dark:border-gray-800/10">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">Notes</h1>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white/20 hover:bg-white/30 dark:bg-gray-800/20 dark:hover:bg-gray-800/30 transition-all"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            ) : (
              <Sun className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            )}
          </button>
        </div>
        
        <button
          onClick={handleNewNote}
          className="w-full flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchFilters.query}
            onChange={(e) => setSearchFilters({ query: e.target.value })}
            className="w-full pl-10 pr-4 py-2 bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-700/30 rounded-lg placeholder-gray-400 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 pb-4 overflow-y-auto">
        <div className="space-y-2">
          <SidebarItem
            icon={FileText}
            label="All Notes"
            count={allNotesCount}
            isActive={viewMode === 'all'}
            onClick={() => setViewMode('all')}
          />
          <SidebarItem
            icon={Pin}
            label="Pinned"
            count={pinnedNotesCount}
            isActive={viewMode === 'pinned'}
            onClick={() => setViewMode('pinned')}
          />
          <SidebarItem
            icon={Archive}
            label="Archived"
            count={archivedNotesCount}
            isActive={viewMode === 'archived'}
            onClick={() => setViewMode('archived')}
          />
        </div>

        {/* Folders */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => toggleSection('folders')}
              className="flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            >
              {expandedSections.folders ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              Folders
            </button>
            <button
              onClick={handleNewFolder}
              className="p-1 rounded hover:bg-white/20 dark:hover:bg-gray-800/20"
            >
              <Plus className="w-3 h-3 text-gray-500" />
            </button>
          </div>
          
          {expandedSections.folders && (
            <div className="space-y-1">
              {folders.map(folder => {
                const folderNotesCount = notes.filter(note => 
                  note.folderId === folder.id && !note.isArchived
                ).length;
                
                return (
                  <SidebarItem
                    key={folder.id}
                    icon={Folder}
                    label={folder.name}
                    count={folderNotesCount}
                    color={folder.color}
                    isActive={viewMode === 'folder' && searchFilters.folderId === folder.id}
                    onClick={() => {
                      setViewMode('folder');
                      setSearchFilters({ folderId: folder.id });
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => toggleSection('tags')}
              className="flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            >
              {expandedSections.tags ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              Tags
            </button>
          </div>
          
          {expandedSections.tags && (
            <div className="space-y-1">
              {tags.filter(tag => tag.count > 0).map(tag => (
                <SidebarItem
                  key={tag.id}
                  icon={Tag}
                  label={tag.name}
                  count={tag.count}
                  color={tag.color}
                  isActive={viewMode === 'tag' && searchFilters.tags.includes(tag.name)}
                  onClick={() => {
                    setViewMode('tag');
                    setSearchFilters({ tags: [tag.name] });
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface SidebarItemProps {
  icon: React.ComponentType<any>;
  label: string;
  count?: number;
  color?: string;
  isActive?: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon: Icon,
  label,
  count,
  color,
  isActive,
  onClick
}) => {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all group ${
        isActive
          ? 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-400'
          : 'hover:bg-white/20 dark:hover:bg-gray-800/20 text-gray-600 dark:text-gray-400'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon 
          className="w-4 h-4" 
          style={color ? { color } : undefined}
        />
        <span className="text-sm font-medium">{label}</span>
      </div>
      {count !== undefined && count > 0 && (
        <span className={`text-xs px-2 py-1 rounded-full ${
          isActive
            ? 'bg-indigo-500/30 text-indigo-600 dark:text-indigo-400'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
};
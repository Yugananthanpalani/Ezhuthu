import React, { useState } from 'react';
import { Search, Pin, Archive, Clock, Tag, X, Filter } from 'lucide-react';
import { useNotes } from '../../contexts/NotesContext';
import { formatDate, truncateText } from '../../utils/storage';

interface MobileNotesListProps {
  searchMode?: boolean;
}

export const MobileNotesList: React.FC<MobileNotesListProps> = ({
  searchMode = false,
}) => {
  const { 
    notes, 
    folders, 
    tags,
    selectedNote, 
    viewMode, 
    searchFilters, 
    selectNote, 
    setSearchFilters,
    setViewMode,
    pinNote, 
    archiveNote, 
    deleteNote 
  } = useNotes();
  
  const [localSearch, setLocalSearch] = useState(searchFilters.query);
  const [showFilters, setShowFilters] = useState(false);

  const filteredNotes = notes.filter(note => {
    if (viewMode === 'pinned' && !note.isPinned) return false;
    if (viewMode === 'archived' && !note.isArchived) return false;
    if (viewMode === 'all' && note.isArchived) return false;
    if (viewMode === 'folder' && note.folderId !== searchFilters.folderId) return false;
    if (viewMode === 'tag' && !note.tags.some(tag => searchFilters.tags.includes(tag))) return false;

    if (localSearch) {
      const query = localSearch.toLowerCase();
      const matchesTitle = note.title.toLowerCase().includes(query);
      const matchesContent = note.content.toLowerCase().includes(query);
      const matchesTags = note.tags.some(tag => tag.toLowerCase().includes(query));
      
      if (!matchesTitle && !matchesContent && !matchesTags) return false;
    }

    return true;
  });

  const sortedNotes = filteredNotes.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const handleSearch = (query: string) => {
    setLocalSearch(query);
    setSearchFilters({ query });
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Search Bar */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search notes..."
            value={localSearch}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-12 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <Filter className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Quick Filters */}
        {showFilters && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
            <FilterChip
              label="All"
              active={viewMode === 'all'}
              onClick={() => setViewMode('all')}
            />
            <FilterChip
              label="Pinned"
              active={viewMode === 'pinned'}
              onClick={() => setViewMode('pinned')}
            />
            <FilterChip
              label="Archived"
              active={viewMode === 'archived'}
              onClick={() => setViewMode('archived')}
            />
          </div>
        )}
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto">
        {sortedNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
              No notes found
            </h3>
            <p className="text-sm text-gray-500">
              {localSearch ? 'Try adjusting your search' : 'Create your first note to get started'}
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {sortedNotes.map(note => (
              <MobileNoteCard
                key={note.id}
                note={note}
                onSelect={() => selectNote(note)}
                onPin={() => pinNote(note.id)}
                onArchive={() => archiveNote(note.id)}
                onDelete={() => {
                  if (confirm('Delete this note?')) {
                    deleteNote(note.id);
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

const FilterChip: React.FC<FilterChipProps> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
      active
        ? 'bg-black dark:bg-white text-white dark:text-black'
        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`}
  >
    {label}
  </button>
);

interface MobileNoteCardProps {
  note: any;
  onSelect: () => void;
  onPin: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

const MobileNoteCard: React.FC<MobileNoteCardProps> = ({
  note,
  onSelect,
  onPin,
  onArchive,
  onDelete
}) => {
  const [showActions, setShowActions] = useState(false);

  return (
    <div
      onClick={onSelect}
      className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 active:bg-gray-100 dark:active:bg-gray-800 transition-colors"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-gray-900 dark:text-white text-base line-clamp-2 flex-1">
          {note.title}
        </h3>
        <div className="flex items-center gap-1 ml-2">
          {note.isPinned && <Pin className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
          {note.isArchived && <Archive className="w-4 h-4 text-gray-600 dark:text-gray-400" />}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowActions(!showActions);
            }}
            className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="w-1 h-1 bg-gray-400 rounded-full mb-1"></div>
            <div className="w-1 h-1 bg-gray-400 rounded-full mb-1"></div>
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
          </button>
        </div>
      </div>

      <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-3">
        {truncateText(note.content.replace(/[#*`]/g, ''), 120)}
      </p>

      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.slice(0, 3).map((tag: string, index: number) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full"
            >
              <Tag className="w-2 h-2" />
              {tag}
            </span>
          ))}
          {note.tags.length > 3 && (
            <span className="px-2 py-1 text-xs text-gray-500">
              +{note.tags.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="w-3 h-3" />
          {formatDate(note.updatedAt)}
        </div>

        {showActions && (
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPin();
                setShowActions(false);
              }}
              className={`p-2 rounded-full transition-colors ${
                note.isPinned 
                  ? 'bg-black dark:bg-white text-white dark:text-black' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              <Pin className="w-3 h-3" />
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                onArchive();
                setShowActions(false);
              }}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              <Archive className="w-3 h-3" />
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
                setShowActions(false);
              }}
              className="p-2 rounded-full bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
import React from 'react';
import { Pin, Archive, ArchiveRestore, Trash2, Clock, Tag } from 'lucide-react';
import { useNotes } from '../contexts/NotesContext';
import { formatDate, truncateText } from '../utils/storage';

export const NotesList: React.FC = () => {
  const { 
    notes, 
    folders, 
    selectedNote, 
    viewMode, 
    searchFilters, 
    selectNote, 
    pinNote, 
    archiveNote, 
    deleteNote 
  } = useNotes();

  const filteredNotes = notes.filter(note => {
    // View mode filtering
    if (viewMode === 'pinned' && !note.isPinned) return false;
    if (viewMode === 'archived' && !note.isArchived) return false;
    if (viewMode === 'all' && note.isArchived) return false;
    if (viewMode === 'folder' && note.folderId !== searchFilters.folderId) return false;
    if (viewMode === 'tag' && !note.tags.some(tag => searchFilters.tags.includes(tag))) return false;

    // Search filtering
    if (searchFilters.query) {
      const query = searchFilters.query.toLowerCase();
      const matchesTitle = note.title.toLowerCase().includes(query);
      const matchesContent = note.content.toLowerCase().includes(query);
      const matchesTags = note.tags.some(tag => tag.toLowerCase().includes(query));
      
      if (!matchesTitle && !matchesContent && !matchesTags) return false;
    }

    return true;
  });

  // Sort notes: pinned first, then by update date
  const sortedNotes = filteredNotes.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const getViewTitle = () => {
    switch (viewMode) {
      case 'all': return 'All Notes';
      case 'pinned': return 'Pinned Notes';
      case 'archived': return 'Archived Notes';
      case 'folder': {
        const folder = folders.find(f => f.id === searchFilters.folderId);
        return folder ? folder.name : 'Folder';
      }
      case 'tag': return `Tagged: ${searchFilters.tags.join(', ')}`;
      default: return 'Notes';
    }
  };

  return (
    <div className="w-80 h-full bg-white/5 dark:bg-gray-900/5 backdrop-blur-sm border-r border-white/10 dark:border-gray-800/10 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10 dark:border-gray-800/10">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
          {getViewTitle()}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {sortedNotes.length} note{sortedNotes.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto">
        {sortedNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <Pin className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
              No notes found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              {searchFilters.query ? 'Try adjusting your search' : 'Create your first note to get started'}
            </p>
          </div>
        ) : (
          <div className="p-2">
            {sortedNotes.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                isSelected={selectedNote?.id === note.id}
                onSelect={() => selectNote(note)}
                onPin={() => pinNote(note.id)}
                onArchive={() => archiveNote(note.id)}
                onDelete={() => deleteNote(note.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface NoteCardProps {
  note: any;
  isSelected: boolean;
  onSelect: () => void;
  onPin: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({
  note,
  isSelected,
  onSelect,
  onPin,
  onArchive,
  onDelete
}) => {
  return (
    <div
      onClick={onSelect}
      className={`p-4 mb-2 rounded-lg cursor-pointer transition-all duration-200 group border ${
        isSelected
          ? 'bg-indigo-500/20 border-indigo-500/30 shadow-lg'
          : 'bg-white/20 hover:bg-white/30 dark:bg-gray-800/20 dark:hover:bg-gray-800/30 border-white/10 hover:border-white/20 dark:border-gray-700/30 dark:hover:border-gray-700/50'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <h3 className={`font-medium text-sm line-clamp-2 ${
          isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-white'
        }`}>
          {note.title}
        </h3>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {note.isPinned && <Pin className="w-3 h-3 text-indigo-500" />}
          {note.isArchived && <Archive className="w-3 h-3 text-gray-500" />}
        </div>
      </div>

      {/* Content Preview */}
      <p className={`text-xs mb-3 line-clamp-3 ${
        isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'
      }`}>
        {truncateText(note.content.replace(/[#*`]/g, ''), 120)}
      </p>

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.slice(0, 3).map((tag: string, index: number) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full"
            >
              <Tag className="w-2 h-2" />
              {tag}
            </span>
          ))}
          {note.tags.length > 3 && (
            <span className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400">
              +{note.tags.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="w-3 h-3" />
          {formatDate(note.updatedAt)}
        </div>
        
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPin();
            }}
            className={`p-1 rounded hover:bg-white/20 dark:hover:bg-gray-700/20 ${
              note.isPinned ? 'text-indigo-500' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Pin className="w-3 h-3" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onArchive();
            }}
            className="p-1 rounded hover:bg-white/20 dark:hover:bg-gray-700/20 text-gray-400 hover:text-gray-600"
          >
            {note.isArchived ? (
              <ArchiveRestore className="w-3 h-3" />
            ) : (
              <Archive className="w-3 h-3" />
            )}
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm('Are you sure you want to delete this note?')) {
                onDelete();
              }
            }}
            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
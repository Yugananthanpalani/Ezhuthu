import React, { useState, useEffect } from 'react';
import { X, Tag, Folder, Hash } from 'lucide-react';
import { useNotes } from '../contexts/NotesContext';
import { useAutosave } from '../hooks/useAutosave';
import { RichTextEditor } from './RichTextEditor';

export const NoteEditor: React.FC = () => {
  const { selectedNote, folders, updateNote, selectNote } = useNotes();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [folderId, setFolderId] = useState<string>('');

  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content);
      setTags([...selectedNote.tags]);
      setFolderId(selectedNote.folderId || '');
    }
  }, [selectedNote]);

  const saveNote = () => {
    if (selectedNote) {
      updateNote(selectedNote.id, {
        title: title.trim() || 'Untitled',
        content,
        tags,
        folderId: folderId || undefined,
      });
    }
  };

  // Autosave functionality
  useAutosave(saveNote, 1000, [title, content, tags, folderId]);

  const addTag = (tagName: string) => {
    const trimmed = tagName.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) {
        addTag(tagInput);
      }
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  if (!selectedNote) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white/5 dark:bg-gray-900/5 backdrop-blur-sm">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6 mx-auto">
            <Hash className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
            Select a note to start editing
          </h2>
          <p className="text-gray-500 dark:text-gray-500">
            Choose a note from the sidebar or create a new one
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white/5 dark:bg-gray-900/5 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 dark:border-gray-800/10">
        <div className="flex-1 mr-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full text-2xl font-bold bg-transparent text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none"
          />
        </div>
        
        <button
          onClick={() => selectNote(null)}
          className="p-2 rounded-lg hover:bg-white/20 dark:hover:bg-gray-800/20 transition-all"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Metadata */}
      <div className="p-4 bg-white/5 dark:bg-gray-900/5 border-b border-white/10 dark:border-gray-800/10">
        <div className="flex items-center gap-4 mb-3">
          {/* Folder Selection */}
          <div className="flex items-center gap-2">
            <Folder className="w-4 h-4 text-gray-500" />
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-700/30 rounded-lg px-3 py-1 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">No Folder</option>
              {folders.map(folder => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tags */}
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-gray-500" />
          <div className="flex flex-wrap items-center gap-2 flex-1">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full cursor-pointer hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-all"
                onClick={() => removeTag(tag)}
              >
                {tag}
                <X className="w-3 h-3" />
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Add tag..."
              className="min-w-0 flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Editor */}
      <RichTextEditor
        content={content}
        onChange={setContent}
        onSave={saveNote}
        className="flex-1"
      />
    </div>
  );
};
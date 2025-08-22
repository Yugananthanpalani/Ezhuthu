import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Bold, Italic, List, Hash, Quote, Code, Save, Tag, X } from 'lucide-react';
import { useNotes } from '../../contexts/NotesContext';
import { useAutosave } from '../../hooks/useAutosave';

interface MobileNoteEditorProps {
  onBack: () => void;
}

export const MobileNoteEditor: React.FC<MobileNoteEditorProps> = ({ onBack }) => {
  const { selectedNote, updateNote, folders } = useNotes();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [showToolbar, setShowToolbar] = useState(false);
  const [folderId, setFolderId] = useState<string>('');
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  useAutosave(saveNote, 1000, [title, content, tags, folderId]);

  const insertText = (before: string, after: string = '') => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
    setContent(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const formatText = (type: string) => {
    switch (type) {
      case 'bold':
        insertText('**', '**');
        break;
      case 'italic':
        insertText('*', '*');
        break;
      case 'h1':
        insertText('# ');
        break;
      case 'ul':
        insertText('- ');
        break;
      case 'quote':
        insertText('> ');
        break;
      case 'code':
        insertText('`', '`');
        break;
    }
  };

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
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  if (!selectedNote) return null;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-black">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </button>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowToolbar(!showToolbar)}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
          >
            <Hash className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </button>
          
          <button
            onClick={saveNote}
            className="p-2 rounded-full bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
          >
            <Save className="w-5 h-5 text-white dark:text-black" />
          </button>
        </div>
      </div>

      {/* Formatting Toolbar */}
      {showToolbar && (
        <div className="p-3 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <ToolbarButton icon={Bold} onClick={() => formatText('bold')} />
            <ToolbarButton icon={Italic} onClick={() => formatText('italic')} />
            <ToolbarButton icon={Hash} onClick={() => formatText('h1')} />
            <ToolbarButton icon={List} onClick={() => formatText('ul')} />
            <ToolbarButton icon={Quote} onClick={() => formatText('quote')} />
            <ToolbarButton icon={Code} onClick={() => formatText('code')} />
          </div>
        </div>
      )}

      {/* Title */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="w-full text-2xl font-bold bg-transparent text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none"
        />
      </div>

      {/* Tags */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full"
            >
              {tag}
              <button
                onClick={() => removeTag(tag)}
                className="hover:bg-gray-300 dark:hover:bg-gray-700 rounded-full p-0.5 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Add tag..."
            className="flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-300 placeholder-gray-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Content Editor */}
      <div className="flex-1 p-4">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing your note..."
          className="w-full h-full bg-transparent text-gray-900 dark:text-white placeholder-gray-500 resize-none focus:outline-none text-base leading-relaxed"
          style={{ minHeight: '200px' }}
        />
      </div>
    </div>
  );
};

interface ToolbarButtonProps {
  icon: React.ComponentType<any>;
  onClick: () => void;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({ icon: Icon, onClick }) => (
  <button
    onClick={onClick}
    className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
  >
    <Icon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
  </button>
);
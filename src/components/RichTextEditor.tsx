import React, { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code,
  Quote,
  Link,
  Save
} from 'lucide-react';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onSave: () => void;
  className?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  content,
  onChange,
  onSave,
  className = ''
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  const getSelection = () => {
    if (textareaRef.current) {
      return {
        start: textareaRef.current.selectionStart,
        end: textareaRef.current.selectionEnd
      };
    }
    return { start: 0, end: 0 };
  };

  const insertText = (before: string, after: string = '') => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
    onChange(newText);
    
    // Reset focus and selection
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
      case 'underline':
        insertText('<u>', '</u>');
        break;
      case 'h1':
        insertText('# ');
        break;
      case 'h2':
        insertText('## ');
        break;
      case 'h3':
        insertText('### ');
        break;
      case 'ul':
        insertText('- ');
        break;
      case 'ol':
        insertText('1. ');
        break;
      case 'code':
        insertText('`', '`');
        break;
      case 'quote':
        insertText('> ');
        break;
      case 'link':
        insertText('[', '](url)');
        break;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 's':
          e.preventDefault();
          onSave();
          break;
        case 'b':
          e.preventDefault();
          formatText('bold');
          break;
        case 'i':
          e.preventDefault();
          formatText('italic');
          break;
        case 'u':
          e.preventDefault();
          formatText('underline');
          break;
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

  const toolbarButtons = [
    { icon: Bold, action: () => formatText('bold'), title: 'Bold (Ctrl+B)' },
    { icon: Italic, action: () => formatText('italic'), title: 'Italic (Ctrl+I)' },
    { icon: Underline, action: () => formatText('underline'), title: 'Underline (Ctrl+U)' },
    { type: 'separator' },
    { icon: Heading1, action: () => formatText('h1'), title: 'Heading 1' },
    { icon: Heading2, action: () => formatText('h2'), title: 'Heading 2' },
    { icon: Heading3, action: () => formatText('h3'), title: 'Heading 3' },
    { type: 'separator' },
    { icon: List, action: () => formatText('ul'), title: 'Bullet List' },
    { icon: ListOrdered, action: () => formatText('ol'), title: 'Numbered List' },
    { type: 'separator' },
    { icon: Code, action: () => formatText('code'), title: 'Inline Code' },
    { icon: Quote, action: () => formatText('quote'), title: 'Quote' },
    { icon: Link, action: () => formatText('link'), title: 'Link' },
    { type: 'separator' },
    { icon: Save, action: onSave, title: 'Save (Ctrl+S)' },
  ];

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-3 border-b border-white/10 dark:border-gray-800/10 bg-white/5 dark:bg-gray-900/5">
        {toolbarButtons.map((button, index) => {
          if (button.type === 'separator') {
            return (
              <div
                key={index}
                className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1"
              />
            );
          }
          
          const Icon = button.icon!;
          return (
            <button
              key={index}
              onClick={button.action}
              title={button.title}
              className="p-2 rounded-lg hover:bg-white/20 dark:hover:bg-gray-800/20 transition-all text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {/* Editor */}
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Start writing your note..."
          className="w-full h-full p-6 bg-transparent text-gray-800 dark:text-white placeholder-gray-400 resize-none focus:outline-none font-mono text-sm leading-relaxed"
          style={{ minHeight: '100%' }}
        />
      </div>
    </div>
  );
};
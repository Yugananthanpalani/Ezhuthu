import React from 'react';
import { X, Sun, Moon, Pin, Archive, FileText, Folder, Tag, Settings } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotes } from '../../contexts/NotesContext';
import { MobileView } from '../MobileApp';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onViewChange: (view: MobileView) => void;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  onViewChange
}) => {
  const { theme, toggleTheme } = useTheme();
  const { notes, folders, tags, setViewMode, setSearchFilters } = useNotes();

  const allNotesCount = notes.filter(note => !note.isArchived).length;
  const pinnedNotesCount = notes.filter(note => note.isPinned && !note.isArchived).length;
  const archivedNotesCount = notes.filter(note => note.isArchived).length;

  const handleViewChange = (mode: any, folderId?: string, tagName?: string) => {
    setViewMode(mode);
    if (folderId) {
      setSearchFilters({ folderId });
    } else if (tagName) {
      setSearchFilters({ tags: [tagName] });
    } else {
      setSearchFilters({ query: '', tags: [] });
    }
    onViewChange('notes');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-80 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 z-50 transform transition-transform duration-300">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Menu</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                ) : (
                  <Sun className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                )}
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-6">
              {/* Main Views */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Views
                </h3>
                <div className="space-y-1">
                  <SidebarItem
                    icon={FileText}
                    label="All Notes"
                    count={allNotesCount}
                    onClick={() => handleViewChange('all')}
                  />
                  <SidebarItem
                    icon={Pin}
                    label="Pinned"
                    count={pinnedNotesCount}
                    onClick={() => handleViewChange('pinned')}
                  />
                  <SidebarItem
                    icon={Archive}
                    label="Archived"
                    count={archivedNotesCount}
                    onClick={() => handleViewChange('archived')}
                  />
                </div>
              </div>

              {/* Folders */}
              {folders.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Folders
                  </h3>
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
                          onClick={() => handleViewChange('folder', folder.id)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tags */}
              {tags.filter(tag => tag.count > 0).length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Tags
                  </h3>
                  <div className="space-y-1">
                    {tags.filter(tag => tag.count > 0).map(tag => (
                      <SidebarItem
                        key={tag.id}
                        icon={Tag}
                        label={tag.name}
                        count={tag.count}
                        color={tag.color}
                        onClick={() => handleViewChange('tag', undefined, tag.name)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Settings */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Other
                </h3>
                <div className="space-y-1">
                  <SidebarItem
                    icon={Settings}
                    label="Settings"
                    onClick={() => onViewChange('settings')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

interface SidebarItemProps {
  icon: React.ComponentType<any>;
  label: string;
  count?: number;
  color?: string;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon: Icon,
  label,
  count,
  color,
  onClick
}) => {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors group"
    >
      <div className="flex items-center gap-3">
        <Icon 
          className="w-5 h-5 text-gray-600 dark:text-gray-400" 
          style={color ? { color } : undefined}
        />
        <span className="font-medium text-gray-900 dark:text-white">{label}</span>
      </div>
      {count !== undefined && count > 0 && (
        <span className="text-sm px-2 py-1 bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full">
          {count}
        </span>
      )}
    </button>
  );
};
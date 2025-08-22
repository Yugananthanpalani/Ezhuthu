import React, { useState } from 'react';
import { Folder, Plus, Edit2, Trash2, FileText, X } from 'lucide-react';
import { useNotes } from '../../contexts/NotesContext';

export const MobileFolders: React.FC = () => {
  const { folders, notes, createFolder, updateFolder, deleteFolder, setViewMode, setSearchFilters } = useNotes();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<any>(null);
  const [folderName, setFolderName] = useState('');
  const [folderColor, setFolderColor] = useState('#3B82F6');

  const colors = [
    '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444',
    '#14B8A6', '#6366F1', '#F97316', '#22C55E', '#06B6D4',
    '#A855F7', '#84CC16', '#F43F5E', '#6B7280', '#1F2937'
  ];

  const handleCreateFolder = () => {
    if (folderName.trim()) {
      createFolder({
        name: folderName.trim(),
        color: folderColor
      });
      setFolderName('');
      setFolderColor('#3B82F6');
      setShowCreateModal(false);
    }
  };

  const handleEditFolder = () => {
    if (editingFolder && folderName.trim()) {
      updateFolder(editingFolder.id, {
        name: folderName.trim(),
        color: folderColor
      });
      setEditingFolder(null);
      setFolderName('');
      setFolderColor('#3B82F6');
      setShowEditModal(false);
    }
  };

  const handleDeleteFolder = (folder: any) => {
    const folderNotes = notes.filter(note => note.folderId === folder.id);
    const message = folderNotes.length > 0 
      ? `Delete "${folder.name}"? ${folderNotes.length} notes will be moved to "No Folder".`
      : `Delete "${folder.name}"?`;
    
    if (confirm(message)) {
      deleteFolder(folder.id);
    }
  };

  const openEditModal = (folder: any) => {
    setEditingFolder(folder);
    setFolderName(folder.name);
    setFolderColor(folder.color);
    setShowEditModal(true);
  };

  const openFolder = (folder: any) => {
    setViewMode('folder');
    setSearchFilters({ folderId: folder.id });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-white dark:bg-black">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Folders</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {folders.length} folder{folders.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="p-3 bg-black dark:bg-white rounded-xl hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
          >
            <Plus className="w-5 h-5 text-white dark:text-black" />
          </button>
        </div>

        {/* Folders Grid */}
        {folders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <Folder className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
              No folders yet
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Create folders to organize your notes
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-medium hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
            >
              Create First Folder
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {folders.map(folder => {
              const folderNotesCount = notes.filter(note => 
                note.folderId === folder.id && !note.isArchived
              ).length;
              
              return (
                <div
                  key={folder.id}
                  className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800"
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => openFolder(folder)}
                      className="flex items-center gap-3 flex-1 text-left"
                    >
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: folder.color + '20' }}
                      >
                        <Folder 
                          className="w-5 h-5" 
                          style={{ color: folder.color }}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {folder.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {folderNotesCount} note{folderNotesCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </button>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(folder)}
                        className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Edit2 className="w-4 h-4 text-gray-500" />
                      </button>
                      <button
                        onClick={() => handleDeleteFolder(folder)}
                        className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Folder Modal */}
      {showCreateModal && (
        <FolderModal
          title="Create Folder"
          folderName={folderName}
          folderColor={folderColor}
          colors={colors}
          onNameChange={setFolderName}
          onColorChange={setFolderColor}
          onClose={() => {
            setShowCreateModal(false);
            setFolderName('');
            setFolderColor('#3B82F6');
          }}
          onConfirm={handleCreateFolder}
          confirmText="Create"
        />
      )}

      {/* Edit Folder Modal */}
      {showEditModal && (
        <FolderModal
          title="Edit Folder"
          folderName={folderName}
          folderColor={folderColor}
          colors={colors}
          onNameChange={setFolderName}
          onColorChange={setFolderColor}
          onClose={() => {
            setShowEditModal(false);
            setEditingFolder(null);
            setFolderName('');
            setFolderColor('#3B82F6');
          }}
          onConfirm={handleEditFolder}
          confirmText="Save"
        />
      )}
    </div>
  );
};

interface FolderModalProps {
  title: string;
  folderName: string;
  folderColor: string;
  colors: string[];
  onNameChange: (name: string) => void;
  onColorChange: (color: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  confirmText: string;
}

const FolderModal: React.FC<FolderModalProps> = ({
  title,
  folderName,
  folderColor,
  colors,
  onNameChange,
  onColorChange,
  onClose,
  onConfirm,
  confirmText
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Folder Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Folder Name
            </label>
            <input
              type="text"
              value={folderName}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Enter folder name..."
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
              autoFocus
            />
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Folder Color
            </label>
            <div className="grid grid-cols-5 gap-3">
              {colors.map(color => (
                <button
                  key={color}
                  onClick={() => onColorChange(color)}
                  className={`w-10 h-10 rounded-xl transition-all ${
                    folderColor === color 
                      ? 'ring-2 ring-gray-900 dark:ring-white ring-offset-2 dark:ring-offset-gray-900' 
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Preview:</p>
            <div className="flex items-center gap-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: folderColor + '20' }}
              >
                <Folder 
                  className="w-4 h-4" 
                  style={{ color: folderColor }}
                />
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                {folderName || 'Folder Name'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!folderName.trim()}
            className="flex-1 px-4 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
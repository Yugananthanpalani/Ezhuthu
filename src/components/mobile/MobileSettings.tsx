import React, { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Download, 
  Upload, 
  Trash2, 
  Info, 
  Shield, 
  Bell,
  Palette,
  Database,
  FileText,
  Settings as SettingsIcon
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotes } from '../../contexts/NotesContext';

export const MobileSettings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { notes, folders, tags } = useNotes();
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const exportData = () => {
    const data = {
      notes,
      folders,
      tags,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notes-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowExportModal(false);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        // Here you would implement the import logic
        // For now, we'll just show an alert
        alert('Import functionality would be implemented here');
        setShowImportModal(false);
      } catch (error) {
        alert('Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to delete all notes, folders, and tags? This action cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
    setShowDeleteModal(false);
  };

  const stats = {
    totalNotes: notes.length,
    pinnedNotes: notes.filter(note => note.isPinned).length,
    archivedNotes: notes.filter(note => note.isArchived).length,
    totalFolders: folders.length,
    totalTags: tags.length,
    storageUsed: new Blob([JSON.stringify({ notes, folders, tags })]).size
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="flex-1 overflow-y-auto bg-white dark:bg-black">
      <div className="p-4 space-y-6">
        {/* App Info */}
        <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-white dark:text-black" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Notes App</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Version 1.0.0</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            A beautiful and powerful note-taking app with folders, tags, and rich text editing.
          </p>
        </div>

        {/* Statistics */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Database className="w-5 h-5" />
            Statistics
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Total Notes" value={stats.totalNotes} />
            <StatCard label="Pinned" value={stats.pinnedNotes} />
            <StatCard label="Archived" value={stats.archivedNotes} />
            <StatCard label="Folders" value={stats.totalFolders} />
            <StatCard label="Tags" value={stats.totalTags} />
            <StatCard label="Storage Used" value={formatBytes(stats.storageUsed)} />
          </div>
        </div>

        {/* Appearance */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Appearance
          </h3>
          <div className="space-y-3">
            <SettingItem
              icon={theme === 'light' ? Sun : Moon}
              title="Theme"
              description={`Currently using ${theme} mode`}
              action={
                <button
                  onClick={toggleTheme}
                  className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium transition-colors"
                >
                  Switch to {theme === 'light' ? 'Dark' : 'Light'}
                </button>
              }
            />
          </div>
        </div>

        {/* Data Management */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Data Management
          </h3>
          <div className="space-y-3">
            <SettingItem
              icon={Download}
              title="Export Data"
              description="Download all your notes, folders, and tags"
              action={
                <button
                  onClick={() => setShowExportModal(true)}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                >
                  Export
                </button>
              }
            />
            <SettingItem
              icon={Upload}
              title="Import Data"
              description="Import notes from a backup file"
              action={
                <button
                  onClick={() => setShowImportModal(true)}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
                >
                  Import
                </button>
              }
            />
            <SettingItem
              icon={Trash2}
              title="Clear All Data"
              description="Delete all notes, folders, and tags"
              action={
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                >
                  Clear
                </button>
              }
            />
          </div>
        </div>

        {/* About */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Info className="w-5 h-5" />
            About
          </h3>
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              This notes app is built with React, TypeScript, and Tailwind CSS. It features:
            </p>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Rich text editing with markdown support</li>
              <li>• Folder organization and tagging system</li>
              <li>• Dark and light theme support</li>
              <li>• Local storage with auto-save</li>
              <li>• Mobile-first responsive design</li>
              <li>• Search and filtering capabilities</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <Modal
          title="Export Data"
          onClose={() => setShowExportModal(false)}
          onConfirm={exportData}
          confirmText="Export"
          confirmColor="blue"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This will download a JSON file containing all your notes, folders, and tags.
          </p>
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Export includes: {stats.totalNotes} notes, {stats.totalFolders} folders, {stats.totalTags} tags
            </p>
          </div>
        </Modal>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <Modal
          title="Import Data"
          onClose={() => setShowImportModal(false)}
          confirmText="Select File"
          confirmColor="green"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Select a JSON backup file to import your notes, folders, and tags.
          </p>
          <input
            type="file"
            accept=".json"
            onChange={importData}
            className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Only JSON files exported from this app are supported.
          </p>
        </Modal>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <Modal
          title="Clear All Data"
          onClose={() => setShowDeleteModal(false)}
          onConfirm={clearAllData}
          confirmText="Delete All"
          confirmColor="red"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Are you sure you want to delete all your data? This action cannot be undone.
          </p>
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">
              This will permanently delete:
            </p>
            <ul className="text-sm text-red-600 dark:text-red-400 mt-1">
              <li>• {stats.totalNotes} notes</li>
              <li>• {stats.totalFolders} folders</li>
              <li>• {stats.totalTags} tags</li>
            </ul>
          </div>
        </Modal>
      )}
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
}

const StatCard: React.FC<StatCardProps> = ({ label, value }) => (
  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-3">
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    <p className="text-lg font-semibold text-gray-900 dark:text-white">{value}</p>
  </div>
);

interface SettingItemProps {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  action: React.ReactNode;
}

const SettingItem: React.FC<SettingItemProps> = ({ icon: Icon, title, description, action }) => (
  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 flex items-center justify-between">
    <div className="flex items-center gap-3 flex-1">
      <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white">{title}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
    </div>
    {action}
  </div>
);

interface ModalProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  confirmColor?: 'blue' | 'green' | 'red';
}

const Modal: React.FC<ModalProps> = ({ 
  title, 
  children, 
  onClose, 
  onConfirm, 
  confirmText = 'Confirm',
  confirmColor = 'blue'
}) => {
  const colorClasses = {
    blue: 'bg-blue-500 hover:bg-blue-600',
    green: 'bg-green-500 hover:bg-green-600',
    red: 'bg-red-500 hover:bg-red-600'
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
        {children}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          {onConfirm && (
            <button
              onClick={onConfirm}
              className={`flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors ${colorClasses[confirmColor]}`}
            >
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
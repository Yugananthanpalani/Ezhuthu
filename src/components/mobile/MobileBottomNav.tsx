import React from 'react';
import { FileText, Search, Folder, Settings } from 'lucide-react';
import { MobileView } from '../MobileApp';

interface MobileBottomNavProps {
  currentView: MobileView;
  onViewChange: (view: MobileView) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onViewChange
}) => {
  const navItems = [
    { id: 'notes' as MobileView, icon: FileText, label: 'Notes' },
    { id: 'search' as MobileView, icon: Search, label: 'Search' },
    { id: 'folders' as MobileView, icon: Folder, label: 'Folders' },
    { id: 'settings' as MobileView, icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800 px-4 py-2">
      <div className="flex items-center justify-around">
        {navItems.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-colors ${
              currentView === id
                ? 'text-black dark:text-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Icon className={`w-5 h-5 ${currentView === id ? 'fill-current' : ''}`} />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
import React, { useState } from 'react';
import { MobileHeader } from './mobile/MobileHeader';
import { MobileNotesList } from './mobile/MobileNotesList';
import { MobileNoteEditor } from './mobile/MobileNoteEditor';
import { MobileBottomNav } from './mobile/MobileBottomNav';
import { MobileSidebar } from './mobile/MobileSidebar';
import { MobileSettings } from './mobile/MobileSettings';
import { MobileFolders } from './mobile/MobileFolders';
import { useNotes } from '../contexts/NotesContext';

export type MobileView = 'notes' | 'editor' | 'search' | 'folders' | 'settings';

export const MobileApp: React.FC = () => {
  const { selectedNote } = useNotes();
  const [currentView, setCurrentView] = useState<MobileView>('notes');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderView = () => {
    if (selectedNote && (currentView === 'notes' || currentView === 'editor')) {
      return <MobileNoteEditor onBack={() => setCurrentView('notes')} />;
    }

    switch (currentView) {
      case 'notes':
        return <MobileNotesList />;
      case 'search':
        return <MobileNotesList searchMode />;
      case 'folders':
        return <MobileFolders />;
      case 'settings':
        return <MobileSettings />;
      default:
        return <MobileNotesList />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-black">
      <MobileHeader 
        currentView={currentView}
        onMenuClick={() => setSidebarOpen(true)}
      />
      
      <main className="flex-1 overflow-hidden">
        {renderView()}
      </main>
      
      {!selectedNote && (
        <MobileBottomNav 
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      )}

      <MobileSidebar 
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onViewChange={(view) => {
          setCurrentView(view);
          setSidebarOpen(false);
        }}
      />
    </div>
  );
};
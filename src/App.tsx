import React from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotesProvider } from './contexts/NotesContext';
import { MobileApp } from './components/MobileApp';

function App() {
  return (
    <ThemeProvider>
      <NotesProvider>
        <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
          <MobileApp />
        </div>
      </NotesProvider>
    </ThemeProvider>
  );
}

export default App;
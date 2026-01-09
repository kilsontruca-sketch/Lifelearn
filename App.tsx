import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { DocumentCreator } from './components/DocumentCreator';
import { LiveTutor } from './components/LiveTutor';
import { CourseCatalog } from './components/CourseCatalog';
import { AiChat } from './components/AiChat';
import { AppMode, GeneratedContent, Language } from './types';
import { LANGUAGES } from './constants';
import { Menu, X } from 'lucide-react';
import LZString from 'lz-string';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [history, setHistory] = useState<GeneratedContent[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [language, setLanguage] = useState<Language>(Language.PORTUGUESE);
  const [sharedContent, setSharedContent] = useState<GeneratedContent | null>(null);

  // Check for share link on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareData = params.get('share');
    if (shareData) {
      try {
        const decompressed = LZString.decompressFromEncodedURIComponent(shareData);
        if (decompressed) {
          const content = JSON.parse(decompressed);
          setSharedContent(content);
          setMode(AppMode.DOCUMENT_CREATOR);
          // Clean URL without reloading
          window.history.replaceState({}, '', window.location.pathname);
        }
      } catch (e) {
        console.error("Failed to parse shared content", e);
      }
    }
  }, []);

  const handleSaveDocument = (content: GeneratedContent) => {
    setHistory(prev => [content, ...prev]);
  };

  const getLanguageLabel = (code: Language) => {
    const lang = LANGUAGES.find(l => l.code === code);
    return lang ? lang.label : code;
  };

  const renderContent = () => {
    switch (mode) {
      case AppMode.DASHBOARD:
        return <Dashboard history={history} />;
      case AppMode.DOCUMENT_CREATOR:
        return <DocumentCreator onSave={handleSaveDocument} language={language} initialContent={sharedContent} />;
      case AppMode.LIVE_TUTOR:
        return <LiveTutor language={language} />;
      case AppMode.COURSES:
        return <CourseCatalog language={language} />;
      case AppMode.AI_CHAT:
        return <AiChat language={language} />;
      default:
        return <Dashboard history={history} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <Sidebar 
        currentMode={mode} 
        setMode={(m) => { 
          setMode(m); 
          setIsSidebarOpen(false); 
          if (m !== AppMode.DOCUMENT_CREATOR) setSharedContent(null); // Clear shared content if leaving view
        }} 
        isOpen={isSidebarOpen}
        currentLanguage={language}
        setLanguage={setLanguage}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden h-16 bg-white border-b border-slate-200 flex items-center px-4 justify-between z-20">
          <span className="font-bold text-slate-800">LifeLearn ({getLanguageLabel(language)})</span>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
             {isSidebarOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Overlay for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-20 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
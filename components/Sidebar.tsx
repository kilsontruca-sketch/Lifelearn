import React from 'react';
import { AppMode, Language } from '../types';
import { LANGUAGES } from '../constants';
import { LayoutDashboard, FileText, Mic, BookOpen, GraduationCap, MessageSquare } from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  isOpen: boolean;
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode, isOpen, currentLanguage, setLanguage }) => {
  const navItems = [
    { mode: AppMode.DASHBOARD, icon: LayoutDashboard, label: 'Visão Geral' },
    { mode: AppMode.DOCUMENT_CREATOR, icon: FileText, label: 'Criador de Docs' },
    { mode: AppMode.COURSES, icon: GraduationCap, label: 'Cursos Online' },
    { mode: AppMode.AI_CHAT, icon: MessageSquare, label: 'Assistente IA' },
    { mode: AppMode.LIVE_TUTOR, icon: Mic, label: 'Tutor ao Vivo' },
  ];

  return (
    <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col`}>
      <div className="flex items-center justify-center h-20 border-b border-slate-700 bg-slate-800 shrink-0">
        <BookOpen className="w-8 h-8 text-emerald-400 mr-2" />
        <h1 className="text-xl font-bold tracking-wider">LifeLearn</h1>
      </div>

      <div className="p-4 border-b border-slate-700 bg-slate-800/50">
        <label className="text-xs text-slate-400 block mb-2 font-semibold uppercase tracking-wider">Idioma de Geração</label>
        <select 
          value={currentLanguage}
          onChange={(e) => setLanguage(e.target.value as Language)}
          className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"
        >
          {LANGUAGES.map(lang => (
            <option key={lang.code} value={lang.code}>
              {lang.flag} {lang.label}
            </option>
          ))}
        </select>
      </div>

      <nav className="mt-4 px-4 space-y-2 flex-1 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.mode}
            onClick={() => setMode(item.mode)}
            className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${
              currentMode === item.mode
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5 mr-3" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-700 bg-slate-800 shrink-0 text-center">
        <p className="text-xs text-slate-400 mb-2">
          Desenvolvido com Gemini 3 & 2.5
        </p>
        <p className="text-[10px] text-slate-500 leading-tight">
          Aplicativo foi criado e desenvolvido pelo <span className="text-slate-400 font-medium">Francisco Kindungo Viola</span>
        </p>
      </div>
    </div>
  );
};
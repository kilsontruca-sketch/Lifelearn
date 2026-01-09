import React, { useState } from 'react';
import { Language } from '../types';
import { generateCourseSyllabus } from '../services/geminiService';
import { Book, Loader2, PlayCircle, Lightbulb } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface CourseCatalogProps {
  language: Language;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({ language }) => {
  const [topic, setTopic] = useState('');
  const [courseContent, setCourseContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const predefinedCourses = [
    "Introdução à Inteligência Artificial",
    "Gestão Financeira Doméstica",
    "Primeiros Socorros Básicos",
    "Oratória e Comunicação",
    "Programação Python para Iniciantes"
  ];

  const handleGenerate = async (selectedTopic: string) => {
    setLoading(true);
    setTopic(selectedTopic);
    try {
      const result = await generateCourseSyllabus(selectedTopic, language);
      setCourseContent(result);
    } catch (e) {
      alert("Falha ao criar o curso.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 bg-slate-50 overflow-hidden">
      <header className="mb-6 shrink-0">
        <h2 className="text-3xl font-bold text-slate-800">Cursos Online</h2>
        <p className="text-slate-600">Gere currículos personalizados em {language} para qualquer assunto.</p>
      </header>

      {!courseContent && !loading && (
        <div className="flex-1 overflow-y-auto">
          <div className="mb-8">
            <div className="flex gap-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Digite um tópico (ex: Física Quântica, Pães Artesanais)..."
                className="flex-1 p-4 rounded-xl border border-slate-300 shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <button 
                onClick={() => handleGenerate(topic)}
                disabled={!topic}
                className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                Criar Curso
              </button>
            </div>
          </div>

          <h3 className="text-lg font-semibold text-slate-700 mb-4">Tópicos Populares</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predefinedCourses.map((c, i) => (
              <button
                key={i}
                onClick={() => handleGenerate(c)}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-400 transition-all text-left flex items-start group"
              >
                <div className="bg-indigo-50 p-3 rounded-lg mr-4 group-hover:bg-emerald-50 transition-colors">
                  <PlayCircle className="w-6 h-6 text-indigo-600 group-hover:text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 group-hover:text-emerald-700">{c}</h4>
                  <span className="text-xs text-slate-500">Toque para gerar</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
          <p className="text-lg text-slate-600">Projetando currículo para <span className="font-bold text-slate-800">{topic}</span>...</p>
          <p className="text-sm text-slate-400 mt-2">Usando IA Pedagógica...</p>
        </div>
      )}

      {courseContent && (
        <div className="flex-1 overflow-hidden flex flex-col bg-white rounded-2xl shadow-lg border border-slate-200">
           <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
             <h3 className="font-bold text-xl text-slate-800 truncate">{topic}</h3>
             <button onClick={() => setCourseContent(null)} className="text-sm text-slate-500 hover:text-slate-800 underline">
               Fechar
             </button>
           </div>
           <div className="p-8 overflow-y-auto prose prose-emerald max-w-none">
             <ReactMarkdown>{courseContent}</ReactMarkdown>
           </div>
        </div>
      )}
    </div>
  );
};
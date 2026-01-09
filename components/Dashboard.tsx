import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { GeneratedContent, DocumentType } from '../types';

interface DashboardProps {
  history: GeneratedContent[];
}

export const Dashboard: React.FC<DashboardProps> = ({ history }) => {
  // Calculate stats
  const academicCount = history.filter(h => [DocumentType.ESSAY, DocumentType.LESSON_PLAN, DocumentType.MATH_WORKSHEET, DocumentType.STUDY_GUIDE].includes(h.type)).length;
  const homeCount = history.filter(h => ![DocumentType.ESSAY, DocumentType.LESSON_PLAN, DocumentType.MATH_WORKSHEET, DocumentType.STUDY_GUIDE].includes(h.type)).length;

  const data = [
    { name: 'Acadêmico', value: academicCount || 1 }, // Default to 1 for visual if empty
    { name: 'Vida Doméstica/Prof', value: homeCount || 1 },
  ];

  const COLORS = ['#3b82f6', '#10b981'];

  const recentActivity = history.slice(0, 5);

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Visão Geral do Aprendizado</h2>
        <p className="text-slate-500">Acompanhe sua jornada educacional holística.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Balance Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-700">Equilíbrio Educacional</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-lg text-white flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold opacity-90">Total de Documentos Criados</h3>
            <p className="text-5xl font-bold mt-2">{history.length}</p>
          </div>
          <div className="mt-4">
            <p className="text-sm opacity-75">Recente: {recentActivity[0]?.type.replace(/_/g, ' ') || 'Nenhum'}</p>
          </div>
        </div>
        
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-700">Meta Holística</h3>
          <p className="text-slate-600 leading-relaxed">
            A verdadeira educação não se resume apenas a notas. Trata-se de inteligência emocional, resolução de conflitos e gestão da vida. 
            Use as ferramentas de <strong>Vida Doméstica</strong> para equilibrar seu rigor acadêmico.
          </p>
          <div className="mt-6 w-full bg-slate-200 rounded-full h-2.5">
            <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: '70%' }}></div>
          </div>
          <p className="text-xs text-slate-500 mt-2 text-right">70% da Meta Semanal</p>
        </div>
      </div>

      {/* History List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-700">Documentos Recentes</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {history.length === 0 ? (
            <div className="p-6 text-center text-slate-400">Nenhum documento criado ainda. Comece indo ao Criador de Docs.</div>
          ) : (
            recentActivity.map((item, idx) => (
              <div key={idx} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-4 ${item.type.includes('ESSAY') || item.type.includes('MATH') ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
                  <div>
                    <p className="font-medium text-slate-700 capitalize">{item.type.replace(/_/g, ' ').toLowerCase()}</p>
                    <p className="text-xs text-slate-400">{item.timestamp.toLocaleDateString()}</p>
                  </div>
                </div>
                <button className="text-indigo-600 text-sm font-medium hover:underline">Ver</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
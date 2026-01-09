import React, { useState, useEffect } from 'react';
import { DocumentType, ToneStyle, GeneratedContent, EducationType, Language } from '../types';
import { DOCUMENT_TEMPLATES } from '../constants';
import { generateEducationalContent, generateEducationalImage, generateVoiceInstruction } from '../services/geminiService';
import { Loader2, Wand2, Image as ImageIcon, Download, Copy, Play, Pause, ChevronDown, FileText, Printer, Check, Link as LinkIcon, Share2, FileDown } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import LZString from 'lz-string';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface DocumentCreatorProps {
  onSave: (content: GeneratedContent) => void;
  language: Language;
  initialContent?: GeneratedContent | null;
}

export const DocumentCreator: React.FC<DocumentCreatorProps> = ({ onSave, language, initialContent }) => {
  const [activeTab, setActiveTab] = useState<EducationType>(EducationType.ACADEMIC);
  const [docType, setDocType] = useState<DocumentType>(DocumentType.ESSAY);
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Estudante do Ensino Médio');
  const [tone, setTone] = useState<ToneStyle>(ToneStyle.FORMAL);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [audioContext] = useState(() => new (window.AudioContext || (window as any).webkitAudioContext)());

  // Export & Copy State
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);

  useEffect(() => {
    if (initialContent) {
      setResult(initialContent.text);
      setGeneratedImage(initialContent.imageUrl || null);
      if (Object.values(DocumentType).includes(initialContent.type as DocumentType)) {
        setDocType(initialContent.type as DocumentType);
        // Find tab for this doc type
        const template = DOCUMENT_TEMPLATES[initialContent.type as DocumentType];
        if (template) {
          setActiveTab(template.type);
        }
      }
    }
  }, [initialContent]);

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);
    setResult(null);
    setGeneratedImage(null);
    setShareLink(null);
    stopAudio();

    try {
      const [text, image] = await Promise.all([
        generateEducationalContent(docType, topic, tone, audience, language),
        generateEducationalImage(topic)
      ]);

      setResult(text);
      setGeneratedImage(image);

      onSave({
        text,
        imageUrl: image || undefined,
        timestamp: new Date(),
        type: docType
      });

    } catch (e) {
      alert("Falha ao gerar conteúdo. Por favor, tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlayVoice = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    if (!result) return;

    try {
      const base64Audio = await generateVoiceInstruction(result.substring(0, 4000), language); // Limit length for TTS API constraints
      if (base64Audio) {
        const binaryString = atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const buffer = await audioContext.decodeAudioData(bytes.buffer);
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
        source.onended = () => setIsPlaying(false);
        setAudioSource(source);
        setIsPlaying(true);
      }
    } catch (e) {
      console.error("Playback error", e);
      alert("Não foi possível gerar a instrução de voz.");
    }
  };

  const stopAudio = () => {
    if (audioSource) {
      audioSource.stop();
      setAudioSource(null);
    }
    setIsPlaying(false);
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleDownloadText = () => {
    if (!result) return;
    const element = document.createElement("a");
    const file = new Blob([result], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${DOCUMENT_TEMPLATES[docType]?.label.replace(/\s+/g, '_') || 'documento'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    setShowExportMenu(false);
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    const element = document.getElementById('printable-area');
    if (!element) return;

    const opt = {
      margin:       10,
      filename:     `${DOCUMENT_TEMPLATES[docType]?.label.replace(/\s+/g, '_') || 'documento'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        setShowExportMenu(false);
    }).catch((err: any) => {
        console.error("PDF generation failed", err);
        alert("Erro ao gerar PDF.");
    });
  };

  const handlePrint = () => {
    window.print();
    setShowExportMenu(false);
  };

  const handleCreateShareLink = () => {
    if (!result) return;
    
    const dataToShare = {
      text: result,
      type: docType,
      imageUrl: generatedImage,
      topic
    };

    const jsonString = JSON.stringify(dataToShare);
    const compressed = LZString.compressToEncodedURIComponent(jsonString);
    const link = `${window.location.origin}${window.location.pathname}?share=${compressed}`;
    
    setShareLink(link);
    // Auto copy
    navigator.clipboard.writeText(link);
    setShowExportMenu(false);
  };

  const getTabLabel = (type: EducationType) => {
    switch (type) {
      case EducationType.ACADEMIC: return 'ACADÊMICO';
      case EducationType.HOME_LIFE: return 'VIDA DOMÉSTICA';
      case EducationType.PROFESSIONAL: return 'PROFISSIONAL';
      default: return type;
    }
  };

  const getToneLabel = (t: string) => {
    switch (t) {
      case ToneStyle.SOCRATIC: return 'Socrático';
      case ToneStyle.FORMAL: return 'Formal';
      case ToneStyle.GENTLE: return 'Gentil';
      case ToneStyle.STRICT: return 'Rigoroso';
      case ToneStyle.HUMOROUS: return 'Bem-humorado';
      case ToneStyle.INSTRUCTIONAL: return 'Instrucional';
      default: return t;
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden bg-slate-50">
      {/* Controls */}
      <div className="w-full lg:w-1/3 p-6 overflow-y-auto border-r border-slate-200 bg-white">
        <h2 className="text-2xl font-bold mb-6 text-slate-800">Criar Material</h2>
        
        {/* Tab Switcher */}
        <div className="flex p-1 bg-slate-100 rounded-lg mb-6 overflow-x-auto">
          {Object.values(EducationType).map((type) => (
             <button 
              key={type}
              onClick={() => setActiveTab(type)}
              className={`flex-1 py-2 px-2 text-xs font-bold uppercase tracking-wide rounded-md transition-all whitespace-nowrap ${activeTab === type ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
            >
              {getTabLabel(type)}
            </button>
          ))}
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Documento</label>
            <select 
              value={docType} 
              onChange={(e) => setDocType(e.target.value as DocumentType)}
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              {Object.entries(DOCUMENT_TEMPLATES)
                .filter(([_, conf]) => conf.type === activeTab)
                .map(([key, conf]) => (
                  <option key={key} value={key}>{conf.label}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tópico / Contexto</label>
            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={DOCUMENT_TEMPLATES[docType]?.hint || "Digite o tópico..."}
              className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Público Alvo</label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300"
                placeholder="Ex: Aluno 5ª série"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tom de Voz</label>
              <select 
                value={tone} 
                onChange={(e) => setTone(e.target.value as ToneStyle)}
                className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {Object.values(ToneStyle).map(t => (
                  <option key={t} value={t}>{getToneLabel(t)}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!topic || isGenerating}
            className={`w-full py-3 rounded-lg flex items-center justify-center space-x-2 font-semibold text-white transition-all
              ${!topic || isGenerating ? 'bg-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg hover:shadow-indigo-500/30'}
            `}
          >
            {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : <Wand2 className="w-5 h-5" />}
            <span>{isGenerating ? 'Gerando...' : `Gerar em ${language}`}</span>
          </button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="w-full lg:w-2/3 p-8 overflow-y-auto relative">
        {!result && !isGenerating && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-300 rounded-xl">
            <Wand2 className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">Selecione os parâmetros e clique em Gerar.</p>
          </div>
        )}

        {isGenerating && (
          <div className="space-y-6 animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="h-64 bg-slate-200 rounded-xl"></div>
            <div className="space-y-3">
              <div className="h-4 bg-slate-200 rounded w-full"></div>
              <div className="h-4 bg-slate-200 rounded w-5/6"></div>
            </div>
          </div>
        )}

        {result && (
          <div id="printable-area" className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-100 p-8">
            <div className="flex justify-between items-start mb-6">
              <h1 className="text-3xl font-bold text-slate-900">{DOCUMENT_TEMPLATES[docType]?.label}</h1>
              <div className="flex space-x-2 no-print">
                 <button 
                  onClick={handlePlayVoice}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full font-medium transition-colors ${isPlaying ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isPlaying ? 'Parar Voz' : 'Ouvir'}</span>
                </button>
                <button 
                  onClick={handleCopy}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative"
                  title="Copiar para área de transferência"
                >
                  {copySuccess ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                </button>
                
                {/* Export Dropdown */}
                <div className="relative">
                  <button 
                      onClick={() => setShowExportMenu(!showExportMenu)}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full flex items-center"
                      title="Opções de Exportação"
                  >
                      <Download className="w-5 h-5" />
                      <ChevronDown className="w-3 h-3 ml-1" />
                  </button>
                  
                  {showExportMenu && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden">
                          <button 
                              onClick={handleDownloadText}
                              className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 flex items-center"
                          >
                              <FileText className="w-4 h-4 mr-2" /> Baixar .TXT
                          </button>
                          <button 
                              onClick={handleDownloadPDF}
                              className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 flex items-center border-t border-slate-100"
                          >
                              <FileDown className="w-4 h-4 mr-2" /> Baixar PDF
                          </button>
                          <button 
                              onClick={handlePrint}
                              className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 flex items-center border-t border-slate-100"
                          >
                              <Printer className="w-4 h-4 mr-2" /> Imprimir / PDF (Sistema)
                          </button>
                          
                          {/* Share Option */}
                          {(docType === DocumentType.TECHNICAL_TUTORIAL || true) && (
                            <button 
                                onClick={handleCreateShareLink}
                                className="w-full text-left px-4 py-3 text-sm text-indigo-600 hover:bg-indigo-50 flex items-center border-t border-slate-100 font-medium"
                            >
                                <LinkIcon className="w-4 h-4 mr-2" /> Gerar Link Compartilhável
                            </button>
                          )}
                      </div>
                  )}
                </div>
              </div>
            </div>

            {shareLink && (
              <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center justify-between animate-fade-in no-print">
                 <div className="flex items-center text-indigo-800 overflow-hidden">
                    <Share2 className="w-5 h-5 mr-3 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">Link Gerado e Copiado!</p>
                      <p className="text-xs truncate opacity-75">{shareLink}</p>
                    </div>
                 </div>
                 <button onClick={() => setShareLink(null)} className="ml-4 text-indigo-500 hover:text-indigo-700">
                   <span className="text-xs font-bold">FECHAR</span>
                 </button>
              </div>
            )}

            {generatedImage && (
              <div className="mb-8 rounded-lg overflow-hidden border border-slate-100 shadow-inner">
                <img src={generatedImage} alt="Recurso Visual" className="w-full object-cover max-h-80" />
                <div className="bg-slate-50 px-4 py-2 text-xs text-slate-500 flex items-center">
                  <ImageIcon className="w-3 h-3 mr-1" /> Imagem Gerada por IA
                </div>
              </div>
            )}

            <div className="prose prose-indigo max-w-none text-slate-700">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
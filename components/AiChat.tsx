import React, { useState, useRef, useEffect } from 'react';
import { getAiClient } from '../services/geminiService';
import { Language } from '../types';
import { MODEL_CONFIGS } from '../constants';
import { Send, Bot, User, Loader2, Mic, MicOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AiChatProps {
  language: Language;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const AiChat: React.FC<AiChatProps> = ({ language }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: `Olá! Sou seu assistente de IA. Como posso ajudar você a aprender hoje? (Respondendo em ${language})` }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);

  const client = getAiClient();

  useEffect(() => {
    // Reset chat when language changes to reset context
    chatRef.current = client.chats.create({
      model: MODEL_CONFIGS.FAST_TEXT,
      config: {
        systemInstruction: `You are a helpful, intelligent educational assistant for the LifeLearn app. 
        Always answer in ${language}. Be concise, accurate, and encouraging. 
        If asked about medical or professional topics, be thorough but advise consulting a real professional.`
      }
    });
    setMessages([{ role: 'model', text: `Pronto para ajudar em ${language}. Pergunte-me qualquer coisa!` }]);
  }, [language]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
    }
  }, []);

  const getLocale = (lang: Language) => {
    switch (lang) {
      case Language.PORTUGUESE: return 'pt-BR';
      case Language.ENGLISH: return 'en-US';
      case Language.SPANISH: return 'es-ES';
      case Language.FRENCH: return 'fr-FR';
      case Language.GERMAN: return 'de-DE';
      case Language.CHINESE: return 'zh-CN';
      case Language.JAPANESE: return 'ja-JP';
      case Language.HINDI: return 'hi-IN';
      case Language.ARABIC: return 'ar-SA';
      default: return 'pt-BR';
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
        alert("Entrada de voz não é suportada neste navegador.");
        return;
    }

    if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
    } else {
        recognitionRef.current.lang = getLocale(language);
        recognitionRef.current.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + (prev ? ' ' : '') + transcript);
            setIsListening(false);
        };
        recognitionRef.current.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
        };
        recognitionRef.current.onend = () => {
            setIsListening(false);
        };
        recognitionRef.current.start();
        setIsListening(true);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !chatRef.current) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const result = await chatRef.current.sendMessageStream({ message: userMsg });
      
      let fullText = '';
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of result) {
        fullText += chunk.text;
        setMessages(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1].text = fullText;
          return newHistory;
        });
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Estou com problemas de conexão no momento. Por favor, tente novamente." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <header className="p-4 border-b border-slate-200 bg-white shadow-sm flex items-center">
        <Bot className="w-6 h-6 text-indigo-600 mr-2" />
        <h2 className="text-lg font-bold text-slate-800">Assistente Tutor IA</h2>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
            }`}>
              <div className="flex items-center gap-2 mb-1 opacity-75 text-xs">
                {m.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                <span>{m.role === 'user' ? 'Você' : 'IA'}</span>
              </div>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                 <ReactMarkdown>{m.text}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center">
               <Loader2 className="w-4 h-4 animate-spin text-slate-400 mr-2" />
               <span className="text-sm text-slate-500">Pensando...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex gap-2">
          <button
             onClick={toggleListening}
             className={`p-3 rounded-xl transition-colors shrink-0 flex items-center justify-center ${
               isListening 
                 ? 'bg-red-500 text-white animate-pulse' 
                 : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
             }`}
             title="Entrada de Voz"
           >
             {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
           </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Faça uma pergunta em ${language}...`}
            className="flex-1 p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <button 
            onClick={handleSend}
            disabled={!input || isLoading}
            className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
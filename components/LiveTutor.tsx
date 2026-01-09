import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { MODEL_CONFIGS } from '../constants';
import { Language } from '../types';
import { Mic, MicOff, Radio, Volume2 } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface LiveTutorProps {
  language: Language;
}

// Audio Utils (Reusing simplified decoding logic)
const encode = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

const createBlob = (data: Float32Array) => {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
};

export const LiveTutor: React.FC<LiveTutorProps> = ({ language }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState('Pronto para conectar');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Re-connect if language changes while connected? 
  // For safety, we keep the session active but users should restart if they want language switch.
  // Ideally, we send a prompt update, but for now, we rely on initial config.

  const startSession = async () => {
    try {
      setStatus('Inicializando áudio de alta qualidade...');
      // Ensure AudioContext is created after user gesture
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const inputAudioContext = new AudioContextClass({ sampleRate: 16000 });
      const outputAudioContext = new AudioContextClass({ sampleRate: 24000 });
      audioContextRef.current = outputAudioContext;

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000
        } 
      });
      streamRef.current = stream;

      setStatus('Conectando ao Gemini Live...');

      const sessionPromise = ai.live.connect({
        model: MODEL_CONFIGS.LIVE_AUDIO,
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setStatus(`Sessão Ativa (${language})`);
            
            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              if (isMuted) return;
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
             const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
             if (base64EncodedAudioString) {
                const outputCtx = audioContextRef.current;
                if (!outputCtx) return;

                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
                
                const audioBuffer = await decodeAudioData(
                  decode(base64EncodedAudioString),
                  outputCtx,
                  24000,
                  1
                );

                const source = outputCtx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputCtx.destination);
                source.addEventListener('ended', () => {
                   sourcesRef.current.delete(source);
                });

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
             }

             if (message.serverContent?.interrupted) {
                sourcesRef.current.forEach(src => src.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
             }
          },
          onclose: () => {
            setStatus('Conexão encerrada');
            setIsConnected(false);
          },
          onerror: (e) => {
            console.error(e);
            setStatus('Ocorreu um erro');
            setIsConnected(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are a helpful educational tutor. 
          Speak clearly and professionally in ${language}. 
          If the user is a medical professional or asks for technical instructions, be precise and formal. 
          Otherwise, be encouraging and helpful.`
        }
      });

    } catch (error) {
      console.error("Failed to start session:", error);
      setStatus('Falha ao conectar. Verifique o microfone.');
    }
  };

  const stopSession = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
    }
    setIsConnected(false);
    setStatus('Pronto para conectar');
    // Force reload to clear all audio states cleanly
    setTimeout(() => window.location.reload(), 500); 
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-slate-900 text-white relative overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0 z-0 opacity-20">
             <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
             <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        </div>

        <div className="z-10 text-center max-w-2xl">
            <div className="w-24 h-24 bg-slate-800 rounded-full mx-auto mb-8 flex items-center justify-center border border-slate-700 shadow-2xl relative">
                {isConnected ? (
                    <div className="absolute inset-0 rounded-full bg-emerald-500 opacity-20 animate-ping"></div>
                ) : null}
                <Radio className={`w-10 h-10 ${isConnected ? 'text-emerald-400' : 'text-slate-500'}`} />
            </div>

            <h1 className="text-4xl font-bold mb-4">Tutor em Tempo Real</h1>
            <p className="text-slate-400 text-lg mb-8">
                IA Conversacional em <span className="text-emerald-400 font-semibold">{language}</span>.
                Perfeito para prática de idiomas, ajuda com deveres ou questões profissionais.
            </p>

            <div className="flex justify-center items-center space-x-6">
                {!isConnected ? (
                    <button 
                        onClick={startSession}
                        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-semibold shadow-lg shadow-indigo-500/30 transition-all transform hover:scale-105 flex items-center"
                    >
                        <Mic className="w-5 h-5 mr-2" />
                        Iniciar Sessão
                    </button>
                ) : (
                    <>
                        <button 
                            onClick={() => setIsMuted(!isMuted)}
                            className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-red-500/20 text-red-400' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
                        >
                           {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                        </button>
                        <button 
                            onClick={stopSession}
                            className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-full font-semibold shadow-lg shadow-red-500/30 transition-all"
                        >
                            Encerrar
                        </button>
                    </>
                )}
            </div>
            
            <div className="mt-8 flex items-center justify-center space-x-2 text-sm text-slate-500">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
                <span>{status}</span>
            </div>
        </div>
    </div>
  );
};
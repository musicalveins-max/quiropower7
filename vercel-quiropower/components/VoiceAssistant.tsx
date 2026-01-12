
import React, { createContext, useContext, useState, useRef, ReactNode } from 'react';
import { Activity, PhoneOff, AlertCircle, Loader2 } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { getSystemInstruction, bookAppointmentTool } from '../constants';
import { useBusiness } from '../App';

interface VoiceContextType {
  isActive: boolean;
  isConnecting: boolean;
  toggleVoice: () => void;
  volume: number;
  error: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const useVoice = () => {
  const context = useContext(VoiceContext);
  if (!context) throw new Error('useVoice must be used within a VoiceProvider');
  return context;
};

function encode(bytes: Uint8Array) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export const VoiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { profile } = useBusiness();
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [volume, setVolume] = useState(0); 
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = () => {
    sourcesRef.current.forEach(source => { try { source.stop(); } catch(e) {} });
    sourcesRef.current.clear();
    if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then(session => { try { session.close(); } catch(e) {} });
        sessionPromiseRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (audioContextRef.current) { audioContextRef.current.close().catch(() => {}); audioContextRef.current = null; }
    if (inputContextRef.current) { inputContextRef.current.close().catch(() => {}); inputContextRef.current = null; }
    setIsActive(false);
    setIsConnecting(false);
    nextStartTimeRef.current = 0;
  };

  const createPCMReplica = (data: Float32Array): Blob => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) int16[i] = data[i] * 32768;
    return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
  };

  const saveAppointment = async (aptData: any) => {
    const localApt = {
        name: aptData.name,
        phone: aptData.phone,
        date: aptData.startISO.split('T')[0],
        time: aptData.startISO.split('T')[1].substring(0, 5),
        type: `${aptData.serviceType} (Voz)`
    };
    const existing = JSON.parse(localStorage.getItem('quiropower_appointments') || '[]');
    localStorage.setItem('quiropower_appointments', JSON.stringify([...existing, localApt]));
    window.dispatchEvent(new Event('storage'));

    const webhookUrl = localStorage.getItem('quiropower_webhook');
    if (!webhookUrl) return;

    // Enriquecer datos para Make
    const payload = {
        ...aptData,
        start: aptData.startISO,
        end: aptData.endISO,
        title: aptData.summary,
        nombre: aptData.name,
        telefono: aptData.phone,
        fecha: aptData.startISO.split('T')[0],
        hora: aptData.startISO.split('T')[1].substring(0, 5),
        business_name: profile.name,
        origin: "VOICE"
    };

    try {
        await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (e) {
        console.error("Error webhook voz:", e);
    }
  };

  const startSession = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      
      const apiKey = process.env.API_KEY;
      if (!apiKey) throw new Error("API_KEY_MISSING");

      const ai = new GoogleGenAI({ apiKey });
      const extraKnowledge = localStorage.getItem('quiropower_knowledge') || "";
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      inputContextRef.current = inputCtx;
      audioContextRef.current = outputCtx;
      const outputNode = outputCtx.createGain();
      outputNode.connect(outputCtx.destination);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              sessionPromiseRef.current?.then(session => session.sendRealtimeInput({ media: createPCMReplica(inputData) }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                await saveAppointment(fc.args);
                sessionPromiseRef.current?.then(session => {
                  session.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result: "OK" } }
                  });
                });
              }
            }
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNode);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onerror: (e) => {
              console.error("Error en Live API:", e);
              setError("Error de conexión de voz");
              cleanup();
          },
          onclose: () => cleanup()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: getSystemInstruction(profile, extraKnowledge),
          tools: [{ functionDeclarations: [bookAppointmentTool] }]
        }
      });
    } catch (e: any) {
      console.error("Error iniciando sesión de voz:", e);
      setError(e.message === "API_KEY_MISSING" ? "Configuración incompleta" : "No se pudo conectar");
      cleanup();
    }
  };

  const toggleVoice = () => (isActive || isConnecting) ? cleanup() : startSession();

  return (
    <VoiceContext.Provider value={{ isActive, isConnecting, toggleVoice, volume, error, syncStatus }}>
      {children}
      {isActive && (
        <div className="fixed bottom-6 left-6 z-[100] flex flex-col items-start gap-3">
            <div className="bg-slate-900/95 text-white px-6 py-5 rounded-3xl flex items-center gap-4 shadow-2xl border border-teal-500/30 backdrop-blur-lg animate-in fade-in zoom-in duration-300">
                <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(20,184,166,0.5)]"><Activity size={24} /></div>
                <div>
                    <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest">En línea con Sandra</p>
                    <p className="text-sm font-semibold">Te escucho...</p>
                </div>
            </div>
            <button onClick={cleanup} className="bg-red-500 hover:bg-red-600 text-white px-10 py-4 rounded-full flex items-center gap-3 shadow-xl font-bold border-none cursor-pointer transition-transform hover:scale-105 active:scale-95">Colgar Llamada</button>
        </div>
      )}
    </VoiceContext.Provider>
  );
};

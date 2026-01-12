
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle as ChatIcon, X as CloseIcon, Send as SendIcon, Loader2 as LoaderIcon } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { getSystemInstruction, bookAppointmentTool } from '../constants';
import { Message, Sender } from '../types';
import { useBusiness } from '../App';

const ChatWidget: React.FC = () => {
  const { profile } = useBusiness();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<any[]>([]); // Historial crudo para la API
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Inicializar chat
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        text: `¡Hola! Soy Sandra de ${profile.name}. ¿Deseas agendar una cita o tienes alguna duda?`,
        sender: Sender.BOT,
        timestamp: new Date()
      }
    ]);
    setHistory([]);
  }, [profile]);

  // Auto-scroll
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const saveAppointment = async (aptData: any) => {
    try {
      const localApt = {
        name: aptData.name,
        phone: aptData.phone,
        date: aptData.startISO?.split('T')[0] || 'N/A',
        time: aptData.startISO?.split('T')[1]?.substring(0, 5) || 'N/A',
        type: aptData.serviceType === 'terapia_quiropractica' ? 'Quiropráctica' : 'Muscular'
      };
      
      const existing = JSON.parse(localStorage.getItem('quiropower_appointments') || '[]');
      localStorage.setItem('quiropower_appointments', JSON.stringify([...existing, localApt]));
      window.dispatchEvent(new Event('storage'));

      const webhookUrl = localStorage.getItem('quiropower_webhook');
      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...aptData, business_name: profile.name, channel: 'Chat' })
        });
      }
    } catch (e) {
      console.error("Error al guardar cita:", e);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    const userMsg: Message = {
      id: Date.now().toString(),
      text: userText,
      sender: Sender.USER,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        throw new Error("API_KEY_MISSING: Verifica las variables de entorno en Netlify.");
      }
      
      const ai = new GoogleGenAI({ apiKey });
      const extraKnowledge = localStorage.getItem('quiropower_knowledge') || "";
      const systemInstruction = getSystemInstruction(profile, extraKnowledge);

      // Construimos los "contents" para la API (Historial + Mensaje Actual)
      let currentContents = [
        ...history,
        { role: 'user', parts: [{ text: userText }] }
      ];

      // LLAMADA 1
      let result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: currentContents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [bookAppointmentTool] }],
        },
      });

      let responsePart = result.candidates?.[0]?.content?.parts || [];
      const call = result.functionCalls?.[0];

      if (call) {
        // Ejecutamos la acción de agendar
        await saveAppointment(call.args);

        // Actualizamos el flujo con la llamada de la IA y la respuesta del sistema
        currentContents = [
          ...currentContents,
          { role: 'model', parts: responsePart },
          {
            role: 'user',
            parts: [{
              functionResponse: {
                id: call.id,
                name: call.name,
                response: { result: "Éxito: Cita agendada en la base de datos de Quiropower." }
              }
            }]
          }
        ];

        // LLAMADA 2 (Para que la IA confirme al usuario)
        result = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: currentContents,
          config: { systemInstruction },
        });

        responsePart = result.candidates?.[0]?.content?.parts || [];
      }

      // Actualizar historial para el siguiente turno
      setHistory([
        ...currentContents,
        { role: 'model', parts: responsePart }
      ]);

      const botText = result.text || "He recibido tu información. ¿Deseas algo más?";
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: botText,
        sender: Sender.BOT,
        timestamp: new Date()
      }]);

    } catch (error: any) {
      console.error("Error crítico en Chat:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: "Ocurrió un error de conexión. Por favor, asegúrate de que el sitio tenga acceso a Internet y que la configuración de la cuenta sea correcta.",
        sender: Sender.SYSTEM,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 px-6 py-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 z-40 flex items-center gap-3 font-bold ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'} bg-teal-600 text-white border-none cursor-pointer`}
      >
        <ChatIcon size={24} />
        <span>Chat con Sandra</span>
      </button>

      <div className={`fixed bottom-6 right-6 w-96 max-w-[90vw] bg-white rounded-3xl shadow-2xl z-50 transition-all duration-300 transform border border-slate-100 overflow-hidden ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-teal-500 rounded-full flex items-center justify-center font-bold text-white">S</div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
            </div>
            <div>
              <h3 className="font-bold text-sm">Sandra IA</h3>
              <p className="text-[10px] opacity-60 uppercase tracking-widest font-bold">Quiropower Online</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-2 rounded-full cursor-pointer border-none bg-transparent text-white transition-colors"><CloseIcon size={20} /></button>
        </div>

        <div className="h-[400px] overflow-y-auto p-5 bg-slate-50 space-y-4 scrollbar-hide">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed ${
                msg.sender === Sender.USER 
                  ? 'bg-teal-600 text-white rounded-tr-none font-medium' 
                  : msg.sender === Sender.SYSTEM 
                    ? 'bg-red-50 text-red-600 border border-red-100 italic text-[11px]' 
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none font-medium'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3 shadow-sm">
                <LoaderIcon size={18} className="animate-spin text-teal-600" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-slate-100">
          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
            <input 
              type="text" 
              value={inputValue} 
              onChange={(e) => setInputValue(e.target.value)} 
              placeholder="Escribe tu mensaje..." 
              className="flex-1 px-4 py-3 bg-slate-100 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-sm font-medium" 
            />
            <button 
              type="submit" 
              disabled={isLoading || !inputValue.trim()} 
              className="bg-teal-600 text-white w-12 h-12 flex items-center justify-center rounded-2xl border-none cursor-pointer hover:bg-teal-700 disabled:bg-slate-300 transition-all active:scale-90 shadow-lg shadow-teal-600/20"
            >
              <SendIcon size={20} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ChatWidget;

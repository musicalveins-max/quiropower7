
import React, { useState, useEffect } from 'react';
import { FileText, Upload, Check, Trash2, X, Lock, Calendar, Link as LinkIcon, MessageSquare, Database, Settings, User, Send, Zap, Info, AlertTriangle, ShieldCheck, LogOut, Activity, Dumbbell } from 'lucide-react';
import { Appointment } from '../types';

const ADMIN_PASSWORD = "QuioAdmin2025"; 

const KnowledgeUploader: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'appointments' | 'training' | 'settings'>('appointments');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordAttempt, setPasswordAttempt] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [text, setText] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [status, setStatus] = useState<'idle' | 'success'>('idle');
  const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    const savedKnowledge = localStorage.getItem('quiropower_knowledge');
    const savedWebhook = localStorage.getItem('quiropower_webhook');
    const savedWA = localStorage.getItem('quiropower_whatsapp');
    const savedApts = localStorage.getItem('quiropower_appointments');
    
    if (savedKnowledge) setText(savedKnowledge);
    if (savedWebhook) setWebhookUrl(savedWebhook);
    if (savedWA) setWhatsappNumber(savedWA);
    if (savedApts) setAppointments(JSON.parse(savedApts));
    
    const session = sessionStorage.getItem('quiropower_admin_active');
    if (session === 'true') setIsAuthorized(true);

    const handleStorage = () => {
        const updatedApts = localStorage.getItem('quiropower_appointments');
        if (updatedApts) setAppointments(JSON.parse(updatedApts));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordAttempt === ADMIN_PASSWORD) {
      setIsAuthorized(true);
      setLoginError(false);
      sessionStorage.setItem('quiropower_admin_active', 'true');
    } else {
      setLoginError(true);
      setPasswordAttempt('');
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    sessionStorage.removeItem('quiropower_admin_active');
    setPasswordAttempt('');
  };

  const saveData = () => {
    localStorage.setItem('quiropower_knowledge', text);
    localStorage.setItem('quiropower_webhook', webhookUrl);
    localStorage.setItem('quiropower_whatsapp', whatsappNumber);
    setStatus('success');
    setHasUnsavedChanges(false);
    setTimeout(() => setStatus('idle'), 3000);
  };

  const testWebhook = async () => {
    if (!webhookUrl.trim() || !webhookUrl.startsWith('http')) {
        alert("Ingresa una URL válida");
        return;
    }
    setTestStatus('loading');
    
    // Payload de prueba completo para que Make.com detecte todos los campos
    const testPayload = {
        summary: "CITA DE PRUEBA - Juan Perez",
        title: "CITA DE PRUEBA - Juan Perez",
        serviceType: "terapia_quiropractica",
        name: "Juan Perez (Prueba)",
        nombre: "Juan Perez (Prueba)",
        phone: "3001234567",
        telefono: "3001234567",
        startISO: "2025-12-31T10:00:00",
        start: "2025-12-31T10:00:00",
        endISO: "2025-12-31T11:00:00",
        end: "2025-12-31T11:00:00",
        fecha: "2025-12-31",
        hora: "10:00",
        business_name: "Quiropower",
        test: true
    };

    try {
        await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testPayload)
        });
        setTestStatus('success');
        setTimeout(() => setTestStatus('idle'), 4000);
    } catch (e) {
        setTestStatus('error');
        setTimeout(() => setTestStatus('idle'), 4000);
    }
  };

  const deleteAppointment = (index: number) => {
    if (confirm('¿Eliminar registro?')) {
        const newApts = appointments.filter((_, i) => i !== index);
        setAppointments(newApts);
        localStorage.setItem('quiropower_appointments', JSON.stringify(newApts));
    }
  };

  const closeAll = () => {
    setIsOpen(false);
    setLoginError(false);
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="text-xs text-slate-500 hover:text-teal-400 flex items-center gap-1 transition bg-transparent border-none cursor-pointer p-0 opacity-50 hover:opacity-100">
        <Lock size={12} /> Administración
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[85vh] border border-white/20">
            <div className="p-6 bg-slate-50 border-b flex justify-between items-center shrink-0">
              <div className="flex items-center gap-4">
                <div className="bg-teal-600 p-2.5 rounded-2xl text-white shadow-lg shadow-teal-600/20"><Settings size={24} /></div>
                <div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight">Panel Quiropower</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Control de Citas por Servicio</p>
                </div>
              </div>
              
              {isAuthorized && (
                <div className="flex bg-slate-200/50 p-1 rounded-xl gap-1">
                    <button onClick={() => setActiveTab('appointments')} className={`px-4 py-2 rounded-lg text-xs font-bold transition border-none cursor-pointer ${activeTab === 'appointments' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}>Citas</button>
                    <button onClick={() => setActiveTab('training')} className={`px-4 py-2 rounded-lg text-xs font-bold transition border-none cursor-pointer ${activeTab === 'training' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}>IA Sandra</button>
                    <button onClick={() => setActiveTab('settings')} className={`px-4 py-2 rounded-lg text-xs font-bold transition border-none cursor-pointer ${activeTab === 'settings' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}>Nube</button>
                    <button onClick={handleLogout} className="px-4 py-2 rounded-lg text-xs font-bold text-red-500 hover:bg-red-50 transition border-none cursor-pointer"><LogOut size={16} /></button>
                </div>
              )}
              <button onClick={closeAll} className="text-slate-400 border-none bg-transparent cursor-pointer p-2 hover:bg-slate-200 rounded-full transition"><X size={24} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-white scrollbar-hide">
              {!isAuthorized ? (
                <div className="h-full flex items-center justify-center p-8 text-center">
                    <form onSubmit={handleLogin} className="max-w-sm w-full space-y-6">
                        <div className="bg-slate-100 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto text-slate-400"><Lock size={40} /></div>
                        <h3 className="text-2xl font-black text-slate-800">Acceso Admin</h3>
                        <input type="password" autoFocus placeholder="PIN" value={passwordAttempt} onChange={(e) => setPasswordAttempt(e.target.value)} className="w-full px-6 py-5 border-2 rounded-2xl focus:outline-none text-center text-xl font-bold tracking-widest bg-slate-50" />
                        <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-2xl cursor-pointer border-none uppercase tracking-widest hover:bg-slate-800">Entrar</button>
                    </form>
                </div>
              ) : (
                <div className="p-8">
                  {activeTab === 'appointments' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-2xl font-black text-slate-800">Citas Recientes</h3>
                        </div>
                        {appointments.length === 0 ? (
                            <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[2rem] text-slate-400">
                                <Calendar className="mx-auto mb-4 opacity-20" size={48} />
                                <p className="font-bold">No hay citas registradas.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {appointments.map((apt, idx) => (
                                    <div key={idx} className="bg-slate-50 border border-slate-100 p-6 rounded-[1.5rem] relative group overflow-hidden">
                                        <div className={`absolute top-0 right-0 px-3 py-1 text-[8px] font-black uppercase tracking-tighter rounded-bl-xl text-white ${apt.type === 'Muscular' ? 'bg-orange-500' : 'bg-teal-600'}`}>
                                            {apt.type}
                                        </div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-bold text-slate-800 text-lg">{apt.name}</h4>
                                            <button onClick={() => deleteAppointment(idx)} className="text-slate-300 hover:text-red-500 border-none bg-transparent cursor-pointer transition"><Trash2 size={16} /></button>
                                        </div>
                                        <div className="flex items-center gap-2 mb-3">
                                            {apt.type === 'Muscular' ? <Dumbbell size={14} className="text-orange-500" /> : <Activity size={14} className="text-teal-600" />}
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">{apt.type === 'Muscular' ? 'Terapia Muscular' : 'Quiropráctica'}</span>
                                        </div>
                                        <div className="text-xs space-y-1 bg-white p-3 rounded-xl border border-slate-200/50">
                                            <p className="font-black text-slate-800 flex items-center gap-2"><Calendar size={12} className="text-teal-600" /> {apt.date} a las {apt.time}</p>
                                            <p className="text-slate-400 font-bold flex items-center gap-2"><User size={12} /> {apt.phone}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                  )}

                  {activeTab === 'training' && (
                    <div className="space-y-6">
                        <h3 className="text-2xl font-black text-slate-800">Entrenamiento de Sandra</h3>
                        <p className="text-sm text-slate-500">Agrega detalles sobre los dos tipos de terapias para que Sandra pueda explicarlos.</p>
                        <textarea 
                            value={text} 
                            onChange={(e) => setText(e.target.value)} 
                            placeholder="Ej: La terapia muscular dura 45 min y ayuda con contracturas. La quiropráctica es para alineación de columna..." 
                            className="w-full h-80 p-6 border-2 border-slate-100 rounded-[1.5rem] focus:border-teal-500 focus:outline-none text-sm bg-slate-50 shadow-inner resize-none transition-all" 
                        />
                    </div>
                  )}

                  {activeTab === 'settings' && (
                    <div className="space-y-8">
                        <div className="p-8 bg-blue-50/50 rounded-[2rem] border-2 border-blue-100">
                            <h4 className="font-black text-blue-900 uppercase text-[10px] tracking-widest mb-4">Integración con Make.com</h4>
                            <p className="text-xs text-blue-700 mb-4 font-medium italic">Nota: Al probar el webhook, Make.com detectará todos los campos necesarios para Google Calendar.</p>
                            <input type="url" placeholder="URL Webhook" value={webhookUrl} onChange={(e) => { setWebhookUrl(e.target.value); setHasUnsavedChanges(true); }} className="w-full px-4 py-4 border-2 border-white bg-white rounded-2xl focus:outline-none text-sm mb-4 shadow-sm" />
                            <button onClick={testWebhook} disabled={testStatus === 'loading'} className={`w-full py-4 rounded-2xl font-black uppercase text-xs cursor-pointer border-none shadow-lg transition-all flex items-center justify-center gap-3 ${testStatus === 'success' ? 'bg-green-500 text-white' : testStatus === 'error' ? 'bg-red-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
                                {testStatus === 'loading' ? 'Probando...' : testStatus === 'success' ? '¡Campos Enviados!' : 'Probar Webhook y Enviar Campos'}
                                <Send size={16} />
                            </button>
                        </div>
                        <div className="bg-slate-900 text-white p-8 rounded-[2rem] text-[10px] space-y-4">
                            <h4 className="font-black text-teal-400 uppercase tracking-widest">TIP PARA DOS CALENDARIOS:</h4>
                            <p className="opacity-80">En Make.com, usa un **Router** después del Webhook. Crea dos rutas usando el filtro **"serviceType"**.</p>
                            <p className="opacity-80">Ruta 1: serviceType Igual a **terapia_quiropractica**.</p>
                            <p className="opacity-80">Ruta 2: serviceType Igual a **terapia_muscular**.</p>
                        </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {isAuthorized && (
              <div className="p-6 bg-slate-50 border-t flex gap-3 shrink-0">
                  <button onClick={closeAll} className="flex-1 py-4 text-slate-600 font-bold bg-transparent border-none cursor-pointer hover:bg-slate-200 rounded-2xl transition">Cerrar</button>
                  <button onClick={saveData} className="flex-[2] py-4 bg-teal-600 text-white rounded-2xl font-black uppercase tracking-widest cursor-pointer border-none shadow-xl hover:bg-teal-700 transition flex items-center justify-center gap-2">
                      {status === 'success' ? <Check size={20} /> : <Database size={20} />}
                      {status === 'success' ? '¡Listo!' : 'Guardar Configuración'}
                  </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default KnowledgeUploader;

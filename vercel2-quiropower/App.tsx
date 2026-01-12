
import React, { createContext, useContext } from 'react';
import NavBar from './components/NavBar';
import ChatWidget from './components/ChatWidget';
import KnowledgeUploader from './components/KnowledgeUploader';
import { VoiceProvider } from './components/VoiceAssistant';
import { BUSINESS_PROFILES } from './constants';
import { BusinessProfile } from './types';
import { Clock, MapPin, Phone, Mail } from 'lucide-react';

interface BusinessContextType {
  profile: BusinessProfile;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) throw new Error("useBusiness must be used within Provider");
  return context;
};

function AppContent() {
  const { profile } = useBusiness();
  
  const scrollTo = (id: string) => () => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <NavBar />
      
      {/* Hero Section */}
      <section id="home" className="relative h-[650px] flex items-center justify-center text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img 
            src={profile.heroImage} 
            alt={profile.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px]"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight animate-in fade-in slide-in-from-bottom duration-700">
            {profile.slogan} <br/><span className="text-teal-400">en {profile.name}</span>
          </h1>
          <p className="text-xl md:text-2xl mb-10 font-medium text-slate-100 max-w-2xl mx-auto leading-relaxed opacity-90">
            {profile.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={scrollTo('contact')} 
              className="px-10 py-5 bg-teal-600 hover:bg-teal-500 text-white rounded-full font-black text-lg transition-all shadow-2xl shadow-teal-600/30 cursor-pointer border-none uppercase tracking-widest hover:scale-105 active:scale-95"
            >
              Agendar Cita
            </button>
            <button 
              onClick={scrollTo('services')} 
              className="px-10 py-5 bg-white/10 backdrop-blur-md border-2 border-white/30 hover:bg-white/20 text-white rounded-full font-black text-lg transition-all cursor-pointer uppercase tracking-widest"
            >
              Servicios
            </button>
          </div>
        </div>
      </section>

      {/* Info Bar */}
      <div className="bg-white border-b border-slate-100 py-12 relative z-20 -mt-10 mx-4 lg:mx-auto max-w-6xl rounded-[2.5rem] shadow-xl">
        <div className="px-8 grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:divide-x divide-slate-100">
          <div className="flex flex-col items-center gap-3">
            <div className="bg-teal-50 p-4 rounded-2xl text-teal-600 mb-2"><Clock className="w-8 h-8" /></div>
            <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Horarios</h3>
            <p className="text-slate-500 text-sm font-medium">Lun-Vie: 8am - 6pm<br/>Sáb: 8am - 12pm</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="bg-teal-50 p-4 rounded-2xl text-teal-600 mb-2"><MapPin className="w-8 h-8" /></div>
            <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Ubicación</h3>
            <p className="text-slate-500 text-sm font-medium">{profile.location}</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="bg-teal-50 p-4 rounded-2xl text-teal-600 mb-2"><Phone className="w-8 h-8" /></div>
            <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Teléfono</h3>
            <p className="text-slate-500 text-sm font-medium">{profile.whatsapp}<br/>Atención Inmediata</p>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <section id="services" className="py-32 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <span className="text-teal-600 font-black uppercase tracking-[0.3em] text-[10px]">Especialidades</span>
          <h2 className="text-4xl md:text-6xl font-black text-slate-800 mt-4 mb-6">Nuestros Servicios</h2>
          <div className="w-24 h-1.5 bg-teal-600 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {profile.services.map((service, i) => (
            <div key={i} className="group bg-white rounded-[3rem] shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-100">
              <div className="h-80 overflow-hidden relative">
                  <img src={service.image} alt={service.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-1000" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-8">
                      <p className="text-white font-medium text-sm">Tratamiento especializado en {profile.location}</p>
                  </div>
              </div>
              <div className="p-10">
                <h3 className="text-3xl font-black text-slate-800 mb-4 group-hover:text-teal-600 transition-colors">{service.title}</h3>
                <p className="text-slate-500 leading-relaxed text-lg mb-6">{service.description}</p>
                <button onClick={scrollTo('contact')} className="text-teal-600 font-black uppercase tracking-widest text-xs flex items-center gap-2 group-hover:gap-4 transition-all bg-transparent border-none cursor-pointer">
                    Saber más <span>→</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonial Lite */}
      <section className="bg-slate-100 py-24">
          <div className="max-w-4xl mx-auto px-4 text-center">
              <div className="text-6xl text-teal-300 font-serif mb-6">“</div>
              <p className="text-2xl md:text-3xl font-medium text-slate-700 italic leading-relaxed mb-8">
                  "El cambio en mi postura y la reducción del dolor fue inmediato. La atención en Quiropower es de otro nivel."
              </p>
              <p className="font-black text-slate-900 uppercase tracking-widest text-sm">- Paciente Satisfecho</p>
          </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-slate-400 py-32 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-20">
              <div className="lg:col-span-5">
                  <h3 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
                      <img src={profile.logo} alt="Logo" className="w-12 h-12 invert" />
                      {profile.name}
                  </h3>
                  <p className="text-lg leading-relaxed mb-10 opacity-70">
                      Estamos comprometidos con la salud de los habitantes de Tocancipá. Utilizamos tecnología de inteligencia artificial para que agendar tu cita sea tan fácil como hablar con un amigo.
                  </p>
                  <div className="flex gap-4">
                      <div className="bg-slate-800 p-4 rounded-2xl hover:bg-teal-600 transition cursor-pointer"><Phone size={24} className="text-white" /></div>
                      <div className="bg-slate-800 p-4 rounded-2xl hover:bg-teal-600 transition cursor-pointer"><Mail size={24} className="text-white" /></div>
                  </div>
              </div>
              <div className="lg:col-span-3">
                  <h4 className="text-xs font-black text-white mb-8 uppercase tracking-[0.3em]">Navegación</h4>
                  <ul className="space-y-4">
                      <li><button onClick={scrollTo('home')} className="hover:text-teal-400 cursor-pointer bg-transparent border-none text-slate-400 transition font-bold text-lg">Inicio</button></li>
                      <li><button onClick={scrollTo('services')} className="hover:text-teal-400 cursor-pointer bg-transparent border-none text-slate-400 transition font-bold text-lg">Servicios</button></li>
                      <li><button onClick={scrollTo('contact')} className="hover:text-teal-400 cursor-pointer bg-transparent border-none text-slate-400 transition font-bold text-lg">Contacto</button></li>
                  </ul>
              </div>
              <div className="lg:col-span-4">
                  <h4 className="text-xs font-black text-white mb-8 uppercase tracking-[0.3em]">Información de Contacto</h4>
                  <ul className="space-y-6">
                      <li className="flex items-start gap-4">
                          <MapPin size={24} className="text-teal-500 shrink-0" />
                          <div>
                              <p className="text-white font-bold text-sm">Dirección Física</p>
                              <p className="text-slate-400 text-sm">{profile.location}</p>
                          </div>
                      </li>
                      <li className="flex items-start gap-4">
                          <Phone size={24} className="text-teal-500 shrink-0" />
                          <div>
                              <p className="text-white font-bold text-sm">WhatsApp / Teléfono</p>
                              <p className="text-slate-400 text-sm">{profile.whatsapp}</p>
                          </div>
                      </li>
                      <li className="flex items-start gap-4">
                          <Mail size={24} className="text-teal-500 shrink-0" />
                          <div>
                              <p className="text-white font-bold text-sm">Correo Electrónico</p>
                              <p className="text-slate-400 text-sm">{profile.email}</p>
                          </div>
                      </li>
                  </ul>
                  <div className="mt-10 bg-slate-800/30 p-6 rounded-[2rem] border border-slate-800">
                    <KnowledgeUploader />
                  </div>
              </div>
          </div>
          <div className="pt-10 border-t border-slate-800 text-center">
              <p className="text-xs font-bold uppercase tracking-widest opacity-30">© 2025 {profile.name} • Tocancipá, Cundinamarca</p>
          </div>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}

function App() {
  // En esta versión limpia, fijamos el negocio a 'quiropower'
  const profile = BUSINESS_PROFILES['quiropower'];

  return (
    <BusinessContext.Provider value={{ profile }}>
      <VoiceProvider>
        <AppContent />
      </VoiceProvider>
    </BusinessContext.Provider>
  );
}

export default App;

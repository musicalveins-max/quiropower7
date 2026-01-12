import React, { useState } from 'react';
import { Menu, X, Phone, Loader2, Square } from 'lucide-react';
import { useVoice } from './VoiceAssistant';
import { useBusiness } from '../App';

const NavBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isActive, isConnecting, toggleVoice } = useVoice();
  const { profile } = useBusiness();

  const handleNavClick = (targetId: string) => {
    setIsOpen(false);
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const VoiceButton = ({ variant = 'desktop' }: { variant?: 'desktop' | 'mobile-header' | 'mobile-menu' }) => {
    const isMobileHeader = variant === 'mobile-header';
    
    return (
      <button 
          onClick={(e) => {
              e.preventDefault();
              toggleVoice();
          }}
          disabled={isConnecting}
          title={isActive ? 'Colgar' : `Llamar a ${profile.name}`}
          className={`
              flex items-center justify-center gap-2 font-bold transition-all duration-300 shadow-lg border-none cursor-pointer
              ${isMobileHeader ? 'w-10 h-10 rounded-full' : 'px-6 py-2.5 rounded-full w-auto'}
              ${isActive 
                  ? 'bg-slate-800 text-white ring-2 ring-red-500' 
                  : 'bg-red-600 text-white hover:bg-red-700 hover:scale-105 active:scale-95'
              }
              ${isConnecting ? 'opacity-80 cursor-wait' : ''}
          `}
      >
          {isConnecting ? (
              <Loader2 size={isMobileHeader ? 18 : 18} className="animate-spin" />
          ) : isActive ? (
              <Square size={isMobileHeader ? 16 : 18} fill="currentColor" />
          ) : (
              <Phone size={isMobileHeader ? 18 : 18} className={!isConnecting ? 'animate-pulse' : ''} />
          )}
          {!isMobileHeader && (
              <span>
                  {isConnecting ? 'Conectando...' : isActive ? 'Colgar' : `Llamar`}
              </span>
          )}
      </button>
    );
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <span className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <img src={profile.logo} alt="Logo" className="w-8 h-8 md:w-10 md:h-10 object-contain" />
              <span className="truncate max-w-[150px] md:max-w-none">{profile.name}</span>
            </span>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <button onClick={() => handleNavClick('home')} className="text-slate-600 hover:text-teal-600 transition cursor-pointer font-semibold bg-transparent border-none">Inicio</button>
            <button onClick={() => handleNavClick('services')} className="text-slate-600 hover:text-teal-600 transition cursor-pointer font-semibold bg-transparent border-none">Servicios</button>
            <div className="pl-4 border-l border-slate-200">
                <VoiceButton variant="desktop" />
            </div>
          </div>

          {/* Mobile Right Icons */}
          <div className="flex items-center md:hidden gap-2">
            <VoiceButton variant="mobile-header" />
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="text-slate-600 p-2 bg-slate-100 rounded-full border-none cursor-pointer transition-colors active:bg-slate-200"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-2xl animate-in slide-in-from-top duration-300">
          <div className="px-4 py-6 space-y-1 flex flex-col items-start">
            <button onClick={() => handleNavClick('home')} className="block w-full text-left px-4 py-4 text-slate-600 font-semibold bg-transparent border-none text-lg hover:bg-slate-50 rounded-xl">Inicio</button>
            <button onClick={() => handleNavClick('services')} className="block w-full text-left px-4 py-4 text-slate-600 font-semibold bg-transparent border-none text-lg hover:bg-slate-50 rounded-xl">Servicios</button>
            <button onClick={() => handleNavClick('contact')} className="block w-full text-left px-4 py-4 text-slate-600 font-semibold bg-transparent border-none text-lg hover:bg-slate-50 rounded-xl">Contacto</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;
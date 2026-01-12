
export enum Sender {
  USER = 'user',
  BOT = 'bot',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
}

export interface Appointment {
  name: string;
  phone: string;
  date: string;
  time: string;
  type: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  image: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  location: string;
  email: string;
  primaryColor: string; // Clase de Tailwind como 'teal-600'
  accentColor: string;  // Clase de Tailwind como 'teal-500'
  logo: string;
  heroImage: string;
  doctorImage: string;
  slogan: string;
  description: string;
  whatsapp: string;
  services: {
    title: string;
    description: string;
    image: string;
    slug: string; // para el asistente
  }[];
  aiInstructions: string;
}

declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}

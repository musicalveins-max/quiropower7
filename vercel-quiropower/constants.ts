
import { FunctionDeclaration, Type } from "@google/genai";
import { BusinessProfile } from "./types";

/**
 * ARCHIVO DE CONFIGURACIÓN MAESTRO
 */

export const BUSINESS_PROFILES: Record<string, BusinessProfile> = {
  quiropower: {
    id: 'quiropower',
    name: "Quiropower",
    location: "Calle 10 #4-56, Local 102, Tocancipá",
    email: "contacto@quiropower.com",
    primaryColor: "teal-600",
    accentColor: "teal-500",
    logo: "https://cdn-icons-png.flaticon.com/512/2966/2966334.png",
    heroImage: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&q=80&w=1200",
    doctorImage: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
    slogan: "Recupera tu bienestar",
    description: "Expertos en salud de columna y sistema nervioso. Ayudamos a tu cuerpo a sanar de forma natural y efectiva.",
    whatsapp: "+57 (300) 123-4567",
    services: [
      {
        title: "Ajuste de Columna",
        description: "Alineamos tu columna para liberar la interferencia nerviosa y mejorar tu salud general.",
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600",
        slug: "terapia_quiropractica"
      },
      {
        title: "Terapia Muscular",
        description: "Técnicas especializadas para relajar tejidos profundos y eliminar contracturas dolorosas.",
        image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=600",
        slug: "terapia_muscular"
      }
    ],
    aiInstructions: "Eres Sandra, la asistente oficial de Quiropower. Ofreces Terapia Quiropráctica y Terapia Muscular. Tu tono es profesional, calmado y muy servicial."
  }
};

export const getSystemInstruction = (profile: BusinessProfile, extraKnowledge: string = "") => {
  const today = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleDateString('es-CO', dateOptions);

  const servicesList = profile.services.map((s, i) => `- ${s.title} (ID: ${s.slug})`).join('\n');

  return `
${profile.aiInstructions}
Ubicación: ${profile.location}.

SERVICIOS:
${servicesList}

INSTRUCCIONES DE AGENDAMIENTO:
1. Confirma el servicio deseado.
2. Solicita Nombre y Celular.
3. Propón o confirma Fecha y Hora.
4. Cuando tengas todo, usa 'bookAppointment'.

CONTEXTO TEMPORAL:
- Hoy es: ${formattedDate}.
- Formato de hora sugerido: HH:mm (ej. 14:30).

INFORMACIÓN ADICIONAL DEL NEGOCIO:
${extraKnowledge}
`;
};

export const bookAppointmentTool: FunctionDeclaration = {
  name: 'bookAppointment',
  parameters: {
    type: Type.OBJECT,
    description: 'Registra una cita médica.',
    properties: {
      summary: { type: Type.STRING, description: 'Título descriptivo (ej: Cita Quiropraxia - Juan Perez).' },
      serviceType: { type: Type.STRING, description: 'Slug del servicio (terapia_quiropractica o terapia_muscular).' },
      name: { type: Type.STRING, description: 'Nombre completo del paciente.' },
      phone: { type: Type.STRING, description: 'Teléfono de contacto.' },
      startISO: { type: Type.STRING, description: 'Fecha y hora de inicio en formato ISO (YYYY-MM-DDTHH:mm:ss).' },
      endISO: { type: Type.STRING, description: 'Fecha y hora de fin en formato ISO (generalmente 1 hora después).' },
    },
    required: ['summary', 'serviceType', 'name', 'phone', 'startISO', 'endISO'],
  },
};

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "explore_world": "Explore the World Safely",
      "real_time_tracking": "Real-time tracking and emergency support at your fingertips.",
      "start_journey": "Start Your Journey",
      "emergency_sos": "Emergency SOS",
      "trusted_by": "Trusted by Thousands",
      "trusted_desc": "Join a community of travelers who prioritize safety.",
      "instant_sos": "Instant SOS Alerts",
      "instant_sos_desc": "Get help immediately with our one-click emergency system."
    }
  },
  es: {
    translation: {
      "explore_world": "Explora el mundo de forma segura",
      "real_time_tracking": "Seguimiento en tiempo real y soporte de emergencia al alcance de tu mano.",
      "start_journey": "Comienza tu viaje",
      "emergency_sos": "SOS de Emergencia",
      "trusted_by": "Con la confianza de miles",
      "trusted_desc": "Únete a una comunidad de viajeros que priorizan la seguridad.",
      "instant_sos": "Alertas SOS instantáneas",
      "instant_sos_desc": "Obtén ayuda de inmediato con nuestro sistema de emergencia de un clic."
    }
  },
  fr: {
    translation: {
      "explore_world": "Explorez le monde en toute sécurité",
      "real_time_tracking": "Suivi en temps réel et assistance d'urgence à portée de main.",
      "start_journey": "Commencez votre voyage",
      "emergency_sos": "SOS d'urgence",
      "trusted_by": "Approuvé par des milliers",
      "trusted_desc": "Rejoignez une communauté de voyageurs qui privilégient la sécurité.",
      "instant_sos": "Alertes SOS instantanées",
      "instant_sos_desc": "Obtenez de l'aide immédiatement avec notre système d'urgence en un clic."
    }
  },
  hi: {
    translation: {
      "explore_world": "सुरक्षित रूप से दुनिया का अन्वेषण करें",
      "real_time_tracking": "आपकी उंगलियों पर वास्तविक समय की ट्रैकिंग और आपातकालीन सहायता।",
      "start_journey": "अपनी यात्रा शुरू करें",
      "emergency_sos": "आपातकालीन SOS",
      "trusted_by": "हजारों द्वारा विश्वसनीय",
      "trusted_desc": "उन यात्रियों के समुदाय में शामिल हों जो सुरक्षा को प्राथमिकता देते हैं।",
      "instant_sos": "तत्काल SOS अलर्ट",
      "instant_sos_desc": "हमारे एक-क्लिक आपातकालीन प्रणाली के साथ तुरंत मदद प्राप्त करें।"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;

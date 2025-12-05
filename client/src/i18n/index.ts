import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import ur from './ur.json';

const savedLanguage = typeof window !== 'undefined' 
  ? localStorage.getItem('language') || 'en' 
  : 'en';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ur: { translation: ur }
    },
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;

export const changeLanguage = (lang: 'en' | 'ur') => {
  i18n.changeLanguage(lang);
  localStorage.setItem('language', lang);
  
  if (lang === 'ur') {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ur';
  } else {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  }
};

export const getCurrentLanguage = () => i18n.language as 'en' | 'ur';

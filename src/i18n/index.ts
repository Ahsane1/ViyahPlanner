import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ur from './locales/ur.json';
import { useUi } from '@/stores/uiStore';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ur: { translation: ur } },
  lng: useUi.getState().language,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;

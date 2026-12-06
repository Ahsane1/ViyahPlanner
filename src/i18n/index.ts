import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ur from './locales/ur.json';
import cardsEn from './locales/cards.en.json';
import cardsUr from './locales/cards.ur.json';
import { useUi } from '@/stores/uiStore';

// cards.*.json holds the calendar (cal) and card design (cs) strings. Top-level keys do not overlap with en/ur.json.
i18n.use(initReactI18next).init({
  resources: { en: { translation: { ...en, ...cardsEn } }, ur: { translation: { ...ur, ...cardsUr } } },
  lng: useUi.getState().language,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;

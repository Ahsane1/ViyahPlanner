import { InteractionFeedback } from '@/components/shared/InteractionFeedback';
import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { useUi } from '@/stores/uiStore';
import { Toaster } from '@/components/ui';

/** Keeps <html lang dir> and i18next in sync with the stored language. */
export function Providers({ children }: { children: React.ReactNode }) {
  const language = useUi((s) => s.language);
  const textSize = useUi((s) => s.textSize);
  // Urdu faces draw smaller than Latin at the same size, so RTL gets a 8% optical boost; 'large' text multiplies on top.
  useEffect(() => {
    const base = language === 'ur' ? 108 : 100;
    document.documentElement.style.fontSize = `${Math.round(base * (textSize === 'large' ? 1.18 : 1))}%`;
  }, [textSize, language]);
  useEffect(() => {
    i18n.changeLanguage(language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);
  return (
    <I18nextProvider i18n={i18n}>
      {children}
      <InteractionFeedback /><Toaster />
    </I18nextProvider>
  );
}

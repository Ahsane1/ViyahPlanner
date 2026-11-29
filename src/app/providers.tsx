import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { useUi } from '@/stores/uiStore';
import { Toaster } from '@/components/ui';

/** Keeps <html lang dir> and i18next in sync with the stored language. */
export function Providers({ children }: { children: React.ReactNode }) {
  const language = useUi((s) => s.language);
  const textSize = useUi((s) => s.textSize);
  useEffect(() => { document.documentElement.style.fontSize = textSize === 'large' ? '118%' : ''; }, [textSize]);
  useEffect(() => {
    i18n.changeLanguage(language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);
  return (
    <I18nextProvider i18n={i18n}>
      {children}
      <Toaster />
    </I18nextProvider>
  );
}

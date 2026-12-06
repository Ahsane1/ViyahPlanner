import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/shared/Logo';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';

/** No-login guest experience: single column, large base type, generous touch targets. */
export default function GuestLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh bg-ivory text-lg">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3">{t('nav.skip')}</a>
      <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-5">
        <Logo />
        <LanguageSwitcher />
      </header>
      <main id="main" className="mx-auto max-w-xl px-5 pb-16"><Outlet /></main>
    </div>
  );
}

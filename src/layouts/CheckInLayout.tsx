import { Outlet, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, WifiSlash } from '@phosphor-icons/react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { useOnline } from '@/hooks/useOnline';
import { Ornament } from '@/components/shared/Ornament';

/** High-contrast, dark, minimal: readable in a crowded, noisy entrance. */
export default function CheckInLayout() {
  const { t } = useTranslation();
  const online = useOnline();
  return (
    <div className="relative isolate min-h-dvh bg-ink text-ivory">
      <div className="checkin-aura" aria-hidden><i /><i /><Ornament className="absolute inset-0 text-gold-500 opacity-[0.05]" /></div>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3 focus:text-ink">{t('nav.skip')}</a>
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4 backdrop-blur-sm">
        <Link to="/app" className="inline-flex items-center gap-2 text-ivory/80 hover:text-white"><ArrowLeft size={20} className="rtl:-scale-x-100" /> {t('chk.planner')}</Link>
        <LanguageSwitcher />
      </header>
      {!online && (
        <p role="status" className="mx-auto mb-3 flex max-w-3xl items-center gap-2 rounded-(--radius-control) bg-gold-500/25 px-4 py-2.5 text-base font-medium text-gold-100">
          <WifiSlash size={20} weight="bold" />{t('chk.offline')}
        </p>
      )}
      <main id="main" className="mx-auto max-w-3xl px-5 pb-10"><Outlet /></main>
    </div>
  );
}

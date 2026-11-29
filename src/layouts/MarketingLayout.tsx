import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/shared/Logo';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button } from '@/components/ui';

export default function MarketingLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3">{t('nav.skip')}</a>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" aria-label={t('brand')}><Logo /></Link>
          <nav className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
            <a href="#features" className="hover:text-ink">{t('nav.features')}</a>
            <a href="#how" className="hover:text-ink">{t('nav.howItWorks')}</a>
          </nav>
          <div className="flex items-center gap-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <Button onClick={() => navigate('/app')} variant="gold">{t('nav.openApp')}</Button>
          </div>
        </div>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  );
}

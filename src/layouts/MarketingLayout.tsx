import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { SignOut, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import { useUi } from '@/stores/uiStore';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/shared/Logo';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button } from '@/components/ui';
import { useAuth } from '@/stores/authStore';

export default function MarketingLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const feedback = useUi((s) => s.feedback);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3">{t('nav.skip')}</a>
      <header className={cn('sticky top-0 z-40 border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-300', scrolled ? 'border-ink/10 bg-ivory/45 shadow-[0_10px_30px_-20px_rgb(52_60_53/0.45)]' : 'border-transparent bg-ivory/5')}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" aria-label={t('brand')}><Logo /></Link>
          <nav className="hidden items-center gap-8 text-sm font-bold text-ink md:flex">
            <a href="#features" className="hover:text-gold-500">{t('nav.features')}</a>
            <a href="#how" className="hover:text-gold-500">{t('nav.howItWorks')}</a>
          </nav>
          <div className="flex items-center gap-3">
            <button type="button" aria-pressed={feedback} onClick={() => useUi.getState().setFeedback(!feedback)} className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/20 bg-paper/40 px-3 text-sm font-bold text-ink backdrop-blur transition hover:border-gold-500 hover:bg-paper">{feedback ? <SpeakerHigh size={18} weight="bold" /> : <SpeakerSlash size={18} weight="bold" />}<span className="hidden lg:inline">{t(feedback ? 'upgrade.soundOn' : 'upgrade.soundOff')}</span></button>
            <Link to="/help" className="inline-flex h-10 items-center rounded-full px-3 text-sm font-bold text-ink transition hover:text-gold-500">{t('nav.help')}</Link>
            <LanguageSwitcher className="hidden bg-paper/50 backdrop-blur sm:inline-flex" />
            <Button onClick={() => navigate('/app')} variant="gold">{t('nav.openApp')}</Button>
            <button type="button" onClick={() => { useAuth.getState().logout(); navigate('/login', { replace: true }); }} aria-label={t('auth.logout')} title={t('auth.logout')} className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 bg-paper/40 text-ink backdrop-blur transition hover:border-gold-500 hover:bg-paper"><SignOut size={18} weight="bold" className="rtl:-scale-x-100" /></button>
          </div>
        </div>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  );
}

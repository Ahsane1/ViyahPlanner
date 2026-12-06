import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SquaresFour, UsersThree, CalendarBlank, EnvelopeSimple, Table, QrCode, ShieldCheck, Gear, CaretDoubleLeft, MagnifyingGlass, ForkKnife, Wallet, ListChecks, Images, Question, SignOut } from '@phosphor-icons/react';
import { PageTransition } from '@/components/shared/PageTransition';
import { Logo } from '@/components/shared/Logo';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { useUi } from '@/stores/uiStore';
import { useSession, roleKey } from '@/stores/sessionStore';
import { LiveSimulator } from '@/features/collaboration/LiveSimulator';
import { useEffect, useRef } from 'react';
import { EventSwitcher } from '@/components/shared/EventSwitcher';
import { GlobalSearch } from '@/components/shared/GlobalSearch';
import { GuestProfileDrawer } from '@/components/shared/GuestProfileDrawer';
import { GuestFormDialog } from '@/features/guests/GuestFormDialog';
import { EventFormDialog } from '@/features/events/EventFormDialog';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/stores/authStore';

const nav = [
  { to: '/app', end: true, key: 'dashboard', Icon: SquaresFour },
  { to: '/app/guests', key: 'guests', Icon: UsersThree },
  { to: '/app/events', key: 'events', Icon: CalendarBlank },
  { to: '/app/invitations', key: 'invitations', Icon: EnvelopeSimple },
  { to: '/app/seating', key: 'seating', Icon: Table },
  { to: '/app/vendor', key: 'vendor', Icon: ForkKnife },
  { to: '/app/budget', key: 'budget', Icon: Wallet },
  { to: '/app/checklist', key: 'checklist', Icon: ListChecks },
  { to: '/app/photos', key: 'photos', Icon: Images },
  { to: '/app/team', key: 'team', Icon: ShieldCheck },
  { to: '/app/settings', key: 'settings', Icon: Gear },
] as const;

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  return (
    <nav data-tour="nav" className="flex flex-col gap-0.5">
      {nav.map(({ to, key, Icon, ...rest }) => (
        <NavLink
          key={key}
          to={to}
          end={'end' in rest}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'nav-item group relative flex items-center gap-3 rounded-(--radius-control) px-2.5 py-2 text-sm transition-all duration-200',
              isActive ? 'nav-item-on text-ivory' : 'text-ink-soft hover:bg-sage-100 hover:text-ink hover:ps-3.5',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors', isActive ? 'bg-ivory/15 ring-1 ring-gold-500/60' : 'bg-sage-100 text-sage-700 group-hover:bg-paper')}>
                <Icon size={18} weight={isActive ? 'fill' : 'light'} />
              </span>
              {t(`nav.${key}`)}
            </>
          )}
        </NavLink>
      ))}
      <div className="diamond-rule my-3" aria-hidden />
      <NavLink to="/checkin" className="nav-item group flex items-center gap-3 rounded-(--radius-control) px-2.5 py-2 text-sm text-ink-soft transition-all duration-200 hover:bg-sage-100 hover:text-ink hover:ps-3.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-100 text-gold-700"><QrCode size={18} weight="light" /></span>
        {t('nav.checkin')}
      </NavLink>
    </nav>
  );
}

export default function OrganizerLayout() {
  const { t } = useTranslation();
  const { menuOpen, setMenuOpen, setSearchOpen, tour } = useUi();
  const open = menuOpen || tour !== null;
  const closeOnMobile = () => { if (window.innerWidth < 1024) setMenuOpen(false); };
  const { user, switchUser, people } = useSession();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
  const seg = pathname.split('/')[2] || 'dashboard';
  const page = t(`nav.${seg}`, { defaultValue: '' });
  document.title = page ? `${page} · ${t('brand')}` : t('brand');
}, [pathname, t]);
  const mainRef = useRef<HTMLElement>(null);
  const showSwitcher = pathname === '/app' || pathname === '/app/guests';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && window.innerWidth < 1024) setMenuOpen(false); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen, setMenuOpen]);

  return (
    <div className="min-h-dvh print:block">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3">{t('nav.skip')}</a>
      {open && <button type="button" aria-label={t('nav.minimize')} tabIndex={-1} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] lg:hidden print:hidden" />}
      <button
        type="button"
        data-open={open}
        aria-label={t('nav.menu')}
        aria-expanded={open}
        aria-controls="float-menu"
        tabIndex={open ? -1 : 0}
        onClick={() => setMenuOpen(true)}
        className="float-fab fixed start-3 top-3 z-50 grid h-12 w-12 place-items-center rounded-full border border-gold-500/50 bg-paper/90 backdrop-blur hover:scale-105 print:hidden"
      >
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
          <path d="M16 3c6 4 9 9 9 14a9 9 0 1 1-18 0c0-5 3-10 9-14Z" stroke="var(--color-gold-500)" strokeWidth="1.4" />
          <path d="M16 11c3 2 4.5 4.5 4.5 7a4.5 4.5 0 1 1-9 0c0-2.5 1.5-5 4.5-7Z" fill="var(--color-sage-600)" />
        </svg>
      </button>
      <aside
        id="float-menu"
        data-open={open}
        aria-hidden={!open}
        className="float-menu sidebar-ornate fixed start-3 top-3 z-50 flex max-h-[calc(100dvh-1.5rem)] w-64 max-w-[calc(100vw-1.5rem)] flex-col overflow-y-auto rounded-3xl border border-line/80 bg-paper/95 p-4 backdrop-blur-md print:hidden"
      >
        <div className="mb-6 flex items-center justify-between gap-2">
          <Link to="/" onClick={closeOnMobile}><Logo /></Link>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label={t('nav.minimize')} title={t('nav.minimize')} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-gold-500 hover:text-ink">
            <CaretDoubleLeft size={16} weight="bold" className="rtl:-scale-x-100" />
          </button>
        </div>
        <NavList onNavigate={closeOnMobile} />
        <div data-tour="viewas" className="surface-ornate mt-6 rounded-2xl bg-sage-100 p-3 text-sm">
          <label className="text-xs text-ink-soft" htmlFor="who">{t('common.viewingAs')}</label>
          <select
            id="who"
            value={user.name}
            onChange={(e) => switchUser(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-paper px-2 py-1.5"
          >
            {people.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          <p className="mt-1.5 text-xs text-gold-700">{t(roleKey(user.role))}</p>
        </div>
      </aside>

      <div className={cn('min-w-0 transition-[padding] duration-300 print:!ps-0', open && 'lg:ps-[17.5rem]')}>
        <header className={cn("sticky top-0 z-30 flex h-16 print:hidden items-center gap-3 border-b border-line bg-ivory/85 backdrop-blur transition-[padding] duration-300", open ? "px-4 lg:px-8" : "ps-[4.5rem] pe-4 lg:pe-8")}>
          <button
            data-tour="search"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 max-w-md flex-1 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm text-ink-soft hover:border-sage-300"
          >
            <MagnifyingGlass size={18} />
            {t('common.search')}
            <kbd className="ms-auto hidden rounded border border-line px-1.5 text-[10px] text-ink-soft sm:block" dir="ltr">Ctrl K</kbd>
          </button>
          <div className="ms-auto flex items-center gap-2"><Link data-tour="help" to="/app/help" aria-label={t('help.open')} title={t('help.open')} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-gold-500 hover:text-ink"><Question size={20} weight="bold" /></Link><LanguageSwitcher /><button type="button" onClick={() => { useAuth.getState().logout(); navigate('/login', { replace: true }); }} aria-label={t('auth.logout')} title={t('auth.logout')} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-paper text-ink-soft transition hover:border-gold-500 hover:text-ink"><SignOut size={20} weight="bold" className="rtl:-scale-x-100" /></button></div>
        </header>
        {showSwitcher && <div className="border-b border-line/70 bg-ivory"><EventSwitcher /></div>}
        <main ref={mainRef} id="main" tabIndex={-1} className="mx-auto max-w-6xl p-4 outline-none sm:p-8 print:p-0">
          <PageTransition focusRef={mainRef} />
        </main>
      </div>

      <LiveSimulator />
      <GlobalSearch />
      <GuestProfileDrawer />
      <GuestFormDialog />
      <EventFormDialog />
    </div>
  );
}

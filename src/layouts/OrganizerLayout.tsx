import { NavLink, Outlet, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SquaresFour, UsersThree, CalendarBlank, EnvelopeSimple, Table, QrCode, ShieldCheck, Gear, List, MagnifyingGlass, ForkKnife, Wallet, ListChecks, Images } from '@phosphor-icons/react';
import { PageTransition } from '@/components/shared/PageTransition';
import { Logo } from '@/components/shared/Logo';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button, Drawer, DrawerContent } from '@/components/ui';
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
    <nav className="flex flex-col gap-0.5">
      {nav.map(({ to, key, Icon, ...rest }) => (
        <NavLink
          key={key}
          to={to}
          end={'end' in rest}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 rounded-(--radius-control) px-3 py-2.5 text-sm transition-colors',
              isActive ? 'bg-sage-600 text-white' : 'text-ink-soft hover:bg-sage-100 hover:text-ink',
            )
          }
        >
          <Icon size={20} weight="light" />
          {t(`nav.${key}`)}
        </NavLink>
      ))}
      <div className="gold-rule my-3" />
      <NavLink to="/checkin" className="flex items-center gap-3 rounded-(--radius-control) px-3 py-2.5 text-sm text-ink-soft hover:bg-sage-100 hover:text-ink">
        <QrCode size={20} weight="light" />
        {t('nav.checkin')}
      </NavLink>
    </nav>
  );
}

export default function OrganizerLayout() {
  const { t } = useTranslation();
  const { sidebarOpen, setSidebarOpen, setSearchOpen } = useUi();
  const { user, switchUser, people } = useSession();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const showSwitcher = pathname === '/app' || pathname === '/app/guests';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr] print:block">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-3">{t('nav.skip')}</a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-e border-line bg-paper p-5 lg:flex print:hidden">
        <Link to="/" className="mb-8"><Logo /></Link>
        <NavList />
        <div className="mt-auto rounded-(--radius-card) bg-sage-100 p-3 text-sm">
          <label className="text-xs text-ink-soft" htmlFor="who">{t('common.viewingAs')}</label>
          <select
            id="who"
            value={user.name}
            onChange={(e) => switchUser(e.target.value)}
            className="mt-1 w-full rounded border border-line bg-paper px-2 py-1.5"
          >
            {people.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          <p className="mt-1.5 text-xs text-gold-700">{t(roleKey(user.role))}</p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 print:hidden items-center gap-3 border-b border-line bg-ivory/85 px-4 backdrop-blur lg:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu" onClick={() => setSidebarOpen(true)}><List size={22} /></Button>
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-10 max-w-md flex-1 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm text-ink-soft hover:border-sage-300"
          >
            <MagnifyingGlass size={18} />
            {t('common.search')}
            <kbd className="ms-auto hidden rounded border border-line px-1.5 text-[10px] text-ink-soft sm:block" dir="ltr">Ctrl K</kbd>
          </button>
          <div className="ms-auto"><LanguageSwitcher /></div>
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
      <Drawer open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <DrawerContent title={t('brand')} className="w-72 lg:hidden">
          <NavList onNavigate={() => setSidebarOpen(false)} />
        </DrawerContent>
      </Drawer>
    </div>
  );
}

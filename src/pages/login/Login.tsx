import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, Circle, Eye, EyeSlash, Fingerprint, GoogleLogo, Key, UserFocus, Crown, UsersThree, Storefront } from '@phosphor-icons/react';
import { Logo } from '@/components/shared/Logo';
import { Ornament } from '@/components/shared/Ornament';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Button, toast } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useAuth, passwordRules, passwordValid, webauthnSupported, type Account, type CredKind, type UserType } from '@/stores/authStore';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

const types: { id: UserType; key: string; Icon: typeof Crown }[] = [
  { id: 'owner', key: 'owner', Icon: Crown },
  { id: 'co-organizer', key: 'coOrganizer', Icon: UsersThree },
  { id: 'vendor', key: 'vendor', Icon: Storefront },
];
const creds: { kind: CredKind; key: string; Icon: typeof Key }[] = [
  { kind: 'fingerprint', key: 'fingerprint', Icon: Fingerprint },
  { kind: 'face', key: 'face', Icon: UserFocus },
  { kind: 'passkey', key: 'passkey', Icon: Key },
];

type Stage = 'form' | 'googleType' | 'enroll';

const inputCls = 'h-11 w-full rounded-(--radius-control) border border-line bg-paper px-3 text-sm outline-none transition focus:border-gold-500 focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-gold-500)_20%,transparent)]';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const auth = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [stage, setStage] = useState<Stage>('form');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [type, setType] = useState<UserType>('owner');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const [account, setAccount] = useState<Account | null>(null);
  const [google, setGoogle] = useState<{ email: string; name: string } | null>(null);
  const gBtn = useRef<HTMLDivElement>(null);
  const bio = webauthnSupported();

  const fail = (key: string) => { setError(t(key)); setShake((n) => n + 1); };
  const done = (a: Account) => {
    const missing = bio && creds.some((c) => !a.creds[c.kind]);
    if (missing) { setAccount(a); setStage('enroll'); } else navigate('/', { replace: true });
  };

  const nameOk = name.trim().length >= 2;
  const pwOk = passwordValid(password) && !(mode === 'up' && password.toLowerCase().includes(name.trim().toLowerCase()) && nameOk);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError('');
    if (!nameOk) return fail('auth.err.name');
    if (mode === 'up') {
      if (!pwOk) return fail('auth.err.weak');
      setBusy(true);
      const r = await auth.signUp(name, password, type);
      setBusy(false);
      if (r === 'taken') return fail('auth.err.taken');
      done(r);
    } else {
      setBusy(true);
      const r = await auth.signIn(name, password);
      setBusy(false);
      if (!r) return fail('auth.err.bad');
      done(r);
    }
  };

  const useCred = async (kind: CredKind) => {
    setError('');
    if (!bio) return fail('auth.err.unsupported');
    try {
      const a = await useAuth.getState().signInWithCred(kind);
      if (a) done(a); else fail('auth.err.noMatch');
    } catch (err) {
      fail((err as Error).message === 'none' ? 'auth.err.noCred' : 'auth.err.cancelled');
    }
  };

  const enrol = async (kind: CredKind) => {
    if (!account) return;
    try { await auth.enroll(account.id, kind); toast.success(t('auth.enrolled', { what: t(`auth.${kind}`) })); }
    catch { toast.error(t('auth.err.cancelled')); }
  };

  // Google: real Google Identity Services button when a client id is configured (VITE_GOOGLE_CLIENT_ID).
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || stage !== 'form') return;
    const init = () => {
      const g = (window as unknown as { google?: { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } } }).google;
      if (!g || !gBtn.current) return;
      g.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: ({ credential }: { credential: string }) => {
          try {
            const p = JSON.parse(decodeURIComponent(escape(atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
            const existing = useAuth.getState().signInGoogle(p.email);
            if (existing) done(existing); else { setGoogle({ email: p.email, name: p.name ?? '' }); setStage('googleType'); }
          } catch { fail('auth.err.google'); }
        },
      });
      g.accounts.id.renderButton(gBtn.current, { theme: 'outline', size: 'large', width: gBtn.current.offsetWidth, text: 'continue_with' });
    };
    if ((window as unknown as { google?: unknown }).google) { init(); return; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init;
    document.head.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, mode]);

  if (auth.current() && stage === 'form') return <Navigate to="/" replace />;

  const Rule = ({ ok, k }: { ok: boolean; k: string }) => (
    <li className={cn('flex items-center gap-1.5 text-xs transition-colors', ok ? 'text-sage-700' : 'text-ink-soft')}>
      {ok ? <Check size={14} weight="bold" /> : <Circle size={14} />}{t(`auth.rule.${k}`)}
      <span className="sr-only">{ok ? t('auth.met') : t('auth.unmet')}</span>
    </li>
  );

  return (
    <div className="relative grid min-h-dvh place-items-center px-4 py-20">
      <div className="login-aura" aria-hidden><i /><i /><Ornament className="" color="currentColor" /></div>
      <header className="absolute inset-x-0 top-0 flex h-16 items-center justify-between px-6">
        <Logo /><LanguageSwitcher className="bg-paper/60 backdrop-blur" />
      </header>

      <main id="main" className="login-card w-full max-w-md">
        <div key={shake} className={cn('surface-ornate rounded-(--radius-card) border border-line bg-paper/90 p-6 shadow-(--shadow-lift) backdrop-blur sm:p-8', shake > 0 && 'login-shake')}>
          {stage === 'form' && (
            <div className="login-stagger">
              <div className="text-center">
                <p className="eyebrow">{t('brand')}</p>
                <h1 className="mt-1 font-display text-4xl">{t(mode === 'in' ? 'auth.welcomeBack' : 'auth.createAccount')}</h1>
                <div className="gold-rule mx-auto mt-3 w-24" />
              </div>

              <div role="tablist" className="relative mt-6 grid grid-cols-2 rounded-full border border-line bg-sage-100 p-1 text-sm font-bold">
                <span aria-hidden className="absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-full bg-paper shadow-(--shadow-soft) transition-transform duration-300 ease-(--ease-calm)" style={{ insetInlineStart: '0.25rem', transform: `translateX(${mode === 'up' ? (document.dir === 'rtl' ? '-100%' : '100%') : '0'})` }} />
                {(['in', 'up'] as const).map((m) => (
                  <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setError(''); }} className="relative z-10 h-9 rounded-full">{t(m === 'in' ? 'auth.signIn' : 'auth.signUp')}</button>
                ))}
              </div>

              <form onSubmit={submit} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="auth-name" className="mb-1 block text-sm font-bold">{t('auth.name')}</label>
                  <input id="auth-name" autoComplete="username" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="auth-pw" className="mb-1 block text-sm font-bold">{t('auth.password')}</label>
                  <div className="relative">
                    <input id="auth-pw" type={show ? 'text' : 'password'} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} maxLength={64} value={password} onChange={(e) => setPassword(e.target.value)} className={cn(inputCls, 'pe-11')} dir="ltr" />
                    <button type="button" onClick={() => setShow(!show)} aria-label={t(show ? 'auth.hide' : 'auth.show')} className="absolute inset-y-0 end-0 grid w-11 place-items-center text-ink-soft hover:text-ink">{show ? <EyeSlash size={18} /> : <Eye size={18} />}</button>
                  </div>
                  {mode === 'up' && (
                    <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1" aria-label={t('auth.rules')}>
                      <Rule ok={passwordRules.len(password)} k="len" /><Rule ok={passwordRules.upper(password)} k="upper" />
                      <Rule ok={passwordRules.lower(password)} k="lower" /><Rule ok={passwordRules.digit(password)} k="digit" />
                      <Rule ok={passwordRules.special(password)} k="special" /><Rule ok={password.length > 0 && passwordRules.noSpace(password)} k="noSpace" />
                    </ul>
                  )}
                </div>

                {mode === 'up' && (
                  <fieldset className="login-step">
                    <legend className="mb-1 text-sm font-bold">{t('auth.userType')}</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {types.map(({ id, key, Icon }) => (
                        <label key={id} className={cn('flex cursor-pointer flex-col items-center gap-1 rounded-(--radius-card) border p-2.5 text-center text-xs font-bold transition hover:-translate-y-0.5', type === id ? 'border-gold-500 bg-gold-100 text-ink ring-1 ring-gold-500/60' : 'border-line bg-paper text-ink-soft')}>
                          <input type="radio" name="utype" value={id} checked={type === id} onChange={() => setType(id)} className="sr-only" />
                          <Icon size={22} weight={type === id ? 'fill' : 'light'} />{t(`auth.${key}`)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}

                <p role="alert" className="min-h-5 text-sm font-bold text-terracotta-600">{error}</p>
                <Button type="submit" variant="gold" size="lg" className="w-full" disabled={busy}>{t(mode === 'in' ? 'auth.signIn' : 'auth.signUp')}</Button>
              </form>

              <div className="my-5 flex items-center gap-3 text-xs text-ink-soft"><span className="gold-rule flex-1" />{t('auth.or')}<span className="gold-rule flex-1 rotate-180" /></div>

              <div className="grid grid-cols-3 gap-2">
                {creds.map(({ kind, key, Icon }) => (
                  <button key={kind} type="button" onClick={() => useCred(kind)} className="bio-btn flex flex-col items-center gap-1.5 rounded-(--radius-card) border border-line bg-paper px-2 py-3 text-xs font-bold transition hover:border-gold-500 hover:shadow-(--shadow-soft)">
                    <span className="bio-pulse grid h-10 w-10 place-items-center rounded-full bg-sage-100 text-sage-700"><Icon size={22} weight="light" /></span>
                    {t(`auth.${key}`)}
                  </button>
                ))}
              </div>

              <div className="mt-3">
                {GOOGLE_CLIENT_ID
                  ? <div ref={gBtn} className="flex min-h-11 justify-center" />
                  : <Button type="button" variant="secondary" size="lg" className="w-full" onClick={() => toast.info(t('auth.err.googleSetup'))}><GoogleLogo size={20} weight="bold" />{t('auth.google')}</Button>}
              </div>
            </div>
          )}

          {stage === 'googleType' && google && (
            <div className="login-step space-y-4 text-center">
              <h1 className="font-display text-3xl">{t('auth.userType')}</h1>
              <p className="text-sm text-ink-soft">{google.email}</p>
              <div className="grid grid-cols-3 gap-2">
                {types.map(({ id, key, Icon }) => (
                  <button key={id} type="button" onClick={() => { done(auth.signUpGoogle(google.email, google.name, id)); }} className="flex flex-col items-center gap-1 rounded-(--radius-card) border border-line bg-paper p-3 text-xs font-bold transition hover:-translate-y-0.5 hover:border-gold-500"><Icon size={22} weight="light" />{t(`auth.${key}`)}</button>
                ))}
              </div>
            </div>
          )}

          {stage === 'enroll' && account && (
            <div className="login-step space-y-4 text-center">
              <span className="login-seal mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold-100 text-gold-700 ring-1 ring-gold-500/60"><Fingerprint size={30} weight="light" /></span>
              <h1 className="font-display text-3xl">{t('auth.enrollTitle')}</h1>
              <p className="text-sm text-ink-soft">{t('auth.enrollBody')}</p>
              <div className="grid grid-cols-3 gap-2">
                {creds.map(({ kind, key, Icon }) => {
                  const on = !!useAuth.getState().accounts.find((a) => a.id === account.id)?.creds[kind];
                  return (
                    <button key={kind} type="button" disabled={on} onClick={async () => { await enrol(kind); setAccount({ ...account }); }} className="bio-btn flex flex-col items-center gap-1.5 rounded-(--radius-card) border border-line bg-paper px-2 py-3 text-xs font-bold transition hover:border-gold-500 disabled:opacity-60">
                      {on ? <Check size={22} weight="bold" className="text-sage-700" /> : <Icon size={22} weight="light" />}{t(`auth.${key}`)}
                    </button>
                  );
                })}
              </div>
              <Button variant="gold" size="lg" className="w-full" onClick={() => navigate('/', { replace: true })}>{t('auth.continue')}</Button>
              <button type="button" onClick={() => navigate('/', { replace: true })} className="text-sm font-bold text-ink-soft hover:text-ink">{t('auth.skip')}</button>
            </div>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-ink-soft">{t('auth.localNote')}</p>
      </main>
    </div>
  );
}

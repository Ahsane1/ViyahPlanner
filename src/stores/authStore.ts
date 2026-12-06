import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useSession } from '@/stores/sessionStore';

export type UserType = 'owner' | 'co-organizer' | 'vendor';
export type CredKind = 'fingerprint' | 'face' | 'passkey';

export interface Account {
  id: string;
  name: string;
  type: UserType;
  salt: string;
  hash: string;
  creds: Partial<Record<CredKind, string>>;
  googleEmail?: string;
}

/** Password rules: 8-64 characters, upper + lower + digit + symbol, no spaces. Shared by the form's live checklist. */
export const passwordRules = {
  len: (p: string) => p.length >= 8 && p.length <= 64,
  upper: (p: string) => /[A-Z]/.test(p),
  lower: (p: string) => /[a-z]/.test(p),
  digit: (p: string) => /\d/.test(p),
  special: (p: string) => /[^A-Za-z0-9\s]/.test(p),
  noSpace: (p: string) => !/\s/.test(p),
};
export const passwordValid = (p: string) => Object.values(passwordRules).every((f) => f(p));

const b64 = (buf: ArrayBuffer | Uint8Array) => {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function hashPassword(password: string, salt: string) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  return b64(await crypto.subtle.digest('SHA-256', bytes));
}

export const webauthnSupported = () => typeof window !== 'undefined' && !!window.PublicKeyCredential && !!navigator.credentials;

interface AuthState {
  accounts: Account[];
  currentId: string | null;
  current: () => Account | null;
  signUp: (name: string, password: string, type: UserType) => Promise<Account | 'taken'>;
  signIn: (name: string, password: string) => Promise<Account | null>;
  signInGoogle: (email: string) => Account | null;
  signUpGoogle: (email: string, name: string, type: UserType) => Account;
  enroll: (id: string, kind: CredKind) => Promise<void>;
  signInWithCred: (kind: CredKind) => Promise<Account | null>;
  logout: () => void;
}

/** Mirror the signed-in account into the session store so the permission checks (`useSession().can`) keep working. */
function syncSession(a: Account) {
  const role = a.type === 'owner' ? 'owner' : 'co-organizer';
  useSession.setState((s) => ({
    user: { name: a.name, role },
    people: s.people.some((p) => p.name === a.name) ? s.people : [...s.people, { name: a.name, role }],
  }));
}

/**
 * Frontend-only auth. Accounts live in this browser's localStorage; passwords are salted + SHA-256 hashed (never stored in plain text).
 * There is no server, so biometric / passkey checks are verified by the device itself (WebAuthn user verification) and not by a backend.
 */
export const useAuth = create<AuthState>()(
  persist(
    (set, get) => {
      const login = (a: Account) => { syncSession(a); set({ currentId: a.id }); return a; };
      const mk = (name: string, type: UserType, extra: Partial<Account>): Account => ({ id: crypto.randomUUID(), name: name.trim(), type, salt: '', hash: '', creds: {}, ...extra });
      return {
        accounts: [],
        currentId: null,
        current: () => get().accounts.find((a) => a.id === get().currentId) ?? null,
        signUp: async (name, password, type) => {
          if (get().accounts.some((a) => a.name.toLowerCase() === name.trim().toLowerCase())) return 'taken';
          const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
          const acc = mk(name, type, { salt, hash: await hashPassword(password, salt) });
          set((s) => ({ accounts: [...s.accounts, acc] }));
          return login(acc);
        },
        signIn: async (name, password) => {
          const acc = get().accounts.find((a) => a.name.toLowerCase() === name.trim().toLowerCase());
          if (!acc || !acc.hash) return null;
          return (await hashPassword(password, acc.salt)) === acc.hash ? login(acc) : null;
        },
        signInGoogle: (email) => {
          const acc = get().accounts.find((a) => a.googleEmail === email);
          return acc ? login(acc) : null;
        },
        signUpGoogle: (email, name, type) => {
          const acc = mk(name || email.split('@')[0], type, { googleEmail: email });
          set((s) => ({ accounts: [...s.accounts, acc] }));
          return login(acc);
        },
        enroll: async (id, kind) => {
          const acc = get().accounts.find((a) => a.id === id);
          if (!acc) return;
          const cred = (await navigator.credentials.create({
            publicKey: {
              challenge: crypto.getRandomValues(new Uint8Array(32)),
              rp: { name: 'ViyahPlanner' },
              user: { id: new TextEncoder().encode(acc.id), name: acc.name, displayName: acc.name },
              pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
              authenticatorSelection: kind === 'passkey'
                ? { residentKey: 'required', userVerification: 'preferred' }
                : { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
              timeout: 60000,
            },
          })) as PublicKeyCredential | null;
          if (!cred) throw new Error('cancelled');
          set((s) => ({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, creds: { ...a.creds, [kind]: b64(cred.rawId) } } : a)) }));
        },
        signInWithCred: async (kind) => {
          const withKind = get().accounts.filter((a) => a.creds[kind]);
          if (!withKind.length) throw new Error('none');
          const res = (await navigator.credentials.get({
            publicKey: {
              challenge: crypto.getRandomValues(new Uint8Array(32)),
              userVerification: kind === 'passkey' ? 'preferred' : 'required',
              allowCredentials: withKind.map((a) => ({ type: 'public-key' as const, id: unb64(a.creds[kind]!) })),
              timeout: 60000,
            },
          })) as PublicKeyCredential | null;
          if (!res) throw new Error('cancelled');
          const id = b64(res.rawId);
          const acc = withKind.find((a) => a.creds[kind] === id);
          return acc ? login(acc) : null;
        },
        logout: () => set({ currentId: null }),
      };
    },
    { name: 'viyah-auth', version: 1, partialize: (s) => ({ accounts: s.accounts, currentId: s.currentId }) },
  ),
);

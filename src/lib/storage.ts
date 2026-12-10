import type { Bonus, Purchase } from './economy';
import type { ActiveSession, FinishedSession } from './timer';

export type Lang = 'en' | 'sl';
export type ThemePref = 'dark' | 'light' | 'system';

export interface Profile {
  name: string;
  jobTitle: string;
  avatar: string;
  monthlySalary: number;
  currency: string;
  hoursPerDay: number;
  daysPerWeek: number;
  createdAt: number;
}

export interface Settings {
  theme: ThemePref;
  lang: Lang;
  sound: boolean;
}

export interface AppData {
  version: 1;
  profile: Profile | null;
  settings: Settings;
  sessions: FinishedSession[];
  active: ActiveSession | null;
  /** achievement id → unlock timestamp */
  unlocked: Record<string, number>;
  /** Toilets bought in the market with wallet coins. */
  purchases: Purchase[];
  /** Equipped toilet id. */
  equipped: string;
  /** Wallet bonuses from invites. */
  bonuses: Bonus[];
  /** Invite code of the friend who sent the link, if any. */
  invitedBy?: string;
}

export const STORAGE_KEY = 'looloot:v1';
/** Key used before the rename; read once so existing players keep their progress. */
export const LEGACY_KEY = 'pooppay:v1';

function detectLang(): Lang {
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('sl')) return 'sl';
  return 'en';
}

export function defaultData(): AppData {
  return {
    version: 1,
    profile: null,
    settings: { theme: 'dark', lang: detectLang(), sound: true },
    sessions: [],
    active: null,
    unlocked: {},
    purchases: [],
    equipped: 'classic',
    bonuses: [],
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Accepts anything and returns valid AppData, keeping what can be kept. */
export function sanitize(raw: unknown): AppData {
  const base = defaultData();
  if (!isObj(raw) || raw.version !== 1) return base;
  const settings = isObj(raw.settings) ? raw.settings : {};
  const sessions = Array.isArray(raw.sessions)
    ? (raw.sessions as unknown[]).filter(
        (s): s is FinishedSession =>
          isObj(s) &&
          typeof s.id === 'string' &&
          typeof s.startedAt === 'number' &&
          typeof s.durationMs === 'number' &&
          typeof s.earned === 'number' &&
          typeof s.currency === 'string',
      ).map((s) => ({ ...s, pauses: typeof s.pauses === 'number' ? s.pauses : 0, endedAt: typeof s.endedAt === 'number' ? s.endedAt : s.startedAt + s.durationMs }))
    : [];
  const active =
    isObj(raw.active) && Array.isArray(raw.active.segments) && typeof raw.active.ratePerSecond === 'number'
      ? (raw.active as unknown as ActiveSession)
      : null;
  const p = raw.profile;
  const profile =
    isObj(p) && typeof p.monthlySalary === 'number' && typeof p.currency === 'string'
      ? ({
          name: String(p.name ?? ''),
          jobTitle: String(p.jobTitle ?? ''),
          avatar: String(p.avatar ?? '🧻'),
          monthlySalary: p.monthlySalary,
          currency: p.currency,
          hoursPerDay: Number(p.hoursPerDay) || 8,
          daysPerWeek: Number(p.daysPerWeek) || 5,
          createdAt: Number(p.createdAt) || Date.now(),
        } satisfies Profile)
      : null;
  return {
    version: 1,
    profile,
    settings: {
      theme: settings.theme === 'light' || settings.theme === 'system' ? settings.theme : 'dark',
      lang: settings.lang === 'sl' || settings.lang === 'en' ? settings.lang : base.settings.lang,
      sound: typeof settings.sound === 'boolean' ? settings.sound : true,
    },
    sessions,
    active,
    unlocked: isObj(raw.unlocked) ? (raw.unlocked as Record<string, number>) : {},
    purchases: Array.isArray(raw.purchases)
      ? (raw.purchases as unknown[]).filter(
          (p): p is Purchase =>
            isObj(p) && typeof p.id === 'string' && typeof p.price === 'number' && typeof p.currency === 'string',
        )
      : [],
    equipped: typeof raw.equipped === 'string' ? raw.equipped : 'classic',
    bonuses: Array.isArray(raw.bonuses)
      ? (raw.bonuses as unknown[]).filter(
          (b): b is Bonus =>
            isObj(b) && (b.reason === 'invite' || b.reason === 'share') && typeof b.amount === 'number' && typeof b.currency === 'string',
        )
      : [],
    invitedBy: typeof raw.invitedBy === 'string' ? raw.invitedBy.replace(/[^A-Za-z0-9]/g, '').slice(0, 20) || undefined : undefined,
  };
}

export function load(): AppData {
  try {
    const text = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
    return text ? sanitize(JSON.parse(text)) : defaultData();
  } catch {
    return defaultData();
  }
}

export function save(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

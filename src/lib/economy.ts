import type { FinishedSession } from './timer';

/**
 * In-game economy: a virtual wallet filled by toilet sessions, XP and levels,
 * and a market of toilets that multiply future wallet earnings.
 * The wallet is play money. Real salary stats never include the bonus.
 */

export interface Toilet {
  id: string;
  name: { en: string; sl: string };
  blurb: { en: string; sl: string };
  /** Price in euros; converted to other currencies with priceIn(). */
  priceEur: number;
  /** Minimum player level needed to buy. */
  level: number;
  /** Wallet earnings multiplier while equipped. */
  multiplier: number;
}

export const TOILETS: Toilet[] = [
  {
    id: 'classic',
    name: { en: 'Office Classic', sl: 'Pisarniška klasika' },
    blurb: { en: 'Standard issue. Gets the job done.', sl: 'Standardna oprema. Opravi svoje.' },
    priceEur: 0,
    level: 1,
    multiplier: 1,
  },
  {
    id: 'turbo',
    name: { en: 'Turbo Flush', sl: 'Turbo splak' },
    blurb: { en: 'Graphite finish, blue LED rim. 50% more per minute.', sl: 'Grafitna barva, modra LED obroba. 50 % več na minuto.' },
    priceEur: 50,
    level: 1,
    multiplier: 1.5,
  },
  {
    id: 'marble',
    name: { en: 'Marble Executive', sl: 'Marmorni direktor' },
    blurb: { en: 'Carrara marble and a black lacquer seat. Double pay.', sl: 'Carrarski marmor in črno lakirana deska. Dvojna plača.' },
    priceEur: 100,
    level: 3,
    multiplier: 2,
  },
  {
    id: 'golden',
    name: { en: '24K Gold Toilet', sl: 'Zlata školjka 24K' },
    blurb: { en: 'Solid gold. Triple pay. Absolutely unnecessary.', sl: 'Čisto zlato. Trojna plača. Popolnoma nepotrebno.' },
    priceEur: 200,
    level: 5,
    multiplier: 3,
  },
];

export const toiletById = (id: string | undefined): Toilet => TOILETS.find((t) => t.id === id) ?? TOILETS[0];

/**
 * Rough value of 1 EUR in other currencies, so prices and demo salaries feel similar everywhere.
 * USD, GBP and CHF are kept at 1 on purpose so the market reads 50 / 100 / 200 there too.
 */
export const CURRENCY_RATE: Record<string, number> = {
  EUR: 1, USD: 1, GBP: 1, CHF: 1,
  KWD: 0.33, BHD: 0.41, OMR: 0.42, JOD: 0.77, KYD: 0.9,
  SGD: 1.45, AUD: 1.6, CAD: 1.5, NZD: 1.8, AED: 4, SAR: 4, QAR: 4, ILS: 4, HKD: 8.5, CNY: 7.8, JPY: 160, KRW: 1500,
  SEK: 11, NOK: 11, DKK: 7.5, PLN: 4.3, CZK: 25, HUF: 400, RSD: 117, BAM: 2,
  INR: 90, BRL: 6, MXN: 20, TRY: 38, ZAR: 20,
};

/** Price in the player's currency, rounded to a friendly number. EUR/USD/GBP/CHF keep 50, 100, 200. */
export function priceIn(currency: string, priceEur: number): number {
  const raw = priceEur * (CURRENCY_RATE[currency] ?? 1);
  if (raw <= 0) return 0;
  const step = 10 ** Math.max(0, Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / step) * step;
}

// ---- XP and levels ----

export const LEVEL_XP = [0, 100, 300, 600, 1000];
export const MAX_LEVEL = LEVEL_XP.length;
export const ACHIEVEMENT_XP = 25;

export const LEVEL_TITLES = {
  en: ['Intern', 'Junior Sitter', 'Senior Sitter', 'Regional Manager', 'Toilet CEO'],
  sl: ['Pripravnik', 'Mlajši sedilec', 'Višji sedilec', 'Regionalni direktor', 'Generalni direktor stranišča'],
};

/** XP for one session: 10 for showing up plus 2 per full minute, counted up to 30 minutes. */
export function sessionXp(s: Pick<FinishedSession, 'durationMs'>): number {
  return 10 + 2 * Math.min(30, Math.floor(Math.max(0, s.durationMs) / 60_000));
}

export function totalXp(sessions: Pick<FinishedSession, 'durationMs'>[], unlockedAchievements: number): number {
  return sessions.reduce((a, s) => a + sessionXp(s), 0) + unlockedAchievements * ACHIEVEMENT_XP;
}

export interface LevelInfo {
  level: number;
  xp: number;
  /** XP at the start of this level. */
  floor: number;
  /** XP needed for the next level, or null at max level. */
  next: number | null;
  /** 0..1 progress towards the next level (1 at max). */
  progress: number;
}

export function levelFor(xp: number): LevelInfo {
  let level = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) level = i + 1;
  const floor = LEVEL_XP[level - 1];
  const next = level < MAX_LEVEL ? LEVEL_XP[level] : null;
  return { level, xp, floor, next, progress: next === null ? 1 : (xp - floor) / (next - floor) };
}

// ---- Invites ----

/** Wallet bonus for a friend who starts through an invite link. */
export const INVITE_BONUS_EUR = 10;
/** One-time wallet bonus for the person who sends their first invite. */
export const SHARE_BONUS_EUR = 5;

export interface Bonus {
  reason: 'invite' | 'share';
  amount: number;
  currency: string;
  at: number;
  from?: string;
}

/** Turns a name into an invite code safe for a URL hash: "Žiga Novak" → "ZigaNovak". */
export function inviteCode(name: string): string {
  const ascii = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 20);
  return ascii || 'friend';
}

/** Reads "#invite-Janez" and returns "Janez", or null. */
export function parseInvite(hash: string): string | null {
  const m = /^#?\/?invite-([A-Za-z0-9]{1,20})$/.exec(hash);
  return m ? m[1] : null;
}

export function inviteLink(base: string, name: string): string {
  return `${base.replace(/#.*$/, '')}#invite-${inviteCode(name)}`;
}

// ---- Wallet ----

export interface Purchase {
  id: string;
  price: number;
  currency: string;
  at: number;
}

/** Wallet coins a session produced. Sessions from before the market count 1:1. */
export const sessionCoins = (s: FinishedSession): number => s.coins ?? s.earned;

export function walletBalance(
  sessions: FinishedSession[],
  purchases: Purchase[],
  currency: string,
  bonuses: Bonus[] = [],
): number {
  const income = sessions.filter((s) => s.currency === currency).reduce((a, s) => a + sessionCoins(s), 0);
  const extra = bonuses.filter((b) => b.currency === currency).reduce((a, b) => a + b.amount, 0);
  const spent = purchases.filter((p) => p.currency === currency).reduce((a, p) => a + p.price, 0);
  return income + extra - spent;
}

export type BuyStatus = 'owned' | 'locked' | 'short' | 'ok';

export function buyStatus(toilet: Toilet, owned: string[], level: number, balance: number, currency: string): BuyStatus {
  if (toilet.priceEur === 0 || owned.includes(toilet.id)) return 'owned';
  if (level < toilet.level) return 'locked';
  if (balance + 1e-9 < priceIn(currency, toilet.priceEur)) return 'short';
  return 'ok';
}

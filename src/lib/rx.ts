/* RAXDEV ekonomija (mRX · RX · 💎). Trgovina, menjalnica in nakupi so v skupni /assets/rx-cloud/rx-shop.js.
   Cene morajo biti enake kot v tabeli rx_shop_items (app 'looloot'). Kovanci v LooLootu so denar v igri, prave statistike plače se ne spremenijo. */
import { useSyncExternalStore } from 'react';
import type { Lang } from './storage';

interface ShopItem {
  id: string;
  gem: number;
  once?: boolean;
  days?: number;
  toggle?: boolean;
  icon: string;
  t: Record<'sl' | 'en', [string, string]>;
  wait?: Record<'sl' | 'en', string>;
  ready?: () => true | string;
  give?: () => void;
}
interface ShopApi {
  open: (k?: string) => void;
  earn: (n: number) => number;
  has: (id: string) => boolean;
  active: (id: string) => boolean;
  big: (id: string) => void;
}
interface ShopLib {
  init: (o: Record<string, unknown> & { items: ShopItem[] }) => ShopApi;
  cloudSeen: (key: string, snap: Record<string, string>) => void;
  cloudJoin: (key: string, cloud: Record<string, string>, local: Record<string, string>) => Record<string, string>;
  reread?: (key: string) => void;
}
type RxWindow = Window & { RXShop?: ShopLib; RX_ECONOMY_APP?: unknown; RX_WALLET_SRC?: string; RX_TEST?: unknown };

const svg = (b: string) => `<svg viewBox="0 0 54 54">${b}</svg>`;
let shop: ShopApi | null = null;
const listeners = new Set<() => void>();
let rev = 0;
const BOOST = 'looloot_boost';
const boosted = () => {
  try {
    return localStorage.getItem(BOOST) === '1';
  } catch {
    return false;
  }
};

/** Naslednja seja z dvojnimi kovanci: vrne množitelj in porabi nakup. */
export function takeBoost(): number {
  if (!boosted()) return 1;
  localStorage.removeItem(BOOST);
  return 2;
}

export function initRx(lang: () => Lang, say: (m: string) => void): void {
  const w = window as unknown as RxWindow;
  if (shop || !w.RXShop) return;
  w.RX_ECONOMY_APP = {
    sl: ['mRX zaslužiš s sejami (do 30 minut na sejo), dosežki in novimi ravnmi.', 'Kovanci v denarnici so denar v igri in ostanejo v LooLootu.', 'Neon obroba je brezplačna po 7 dneh uporabe, diamantna krona po 14.', 'Za najvišjo raven dobiš 10 💎.'],
    en: ['You earn mRX with sessions (up to 30 minutes each), achievements and new levels.', 'Wallet coins are in-game money and stay in LooLoot.', 'The neon rim is free after 7 days of use, the diamond crown after 14.', 'The top level gives you 10 💎.'],
  };
  try {
    shop = w.RXShop.init({
      app: 'looloot', key: 'looloot_rx1', lang, walletSrc: w.RX_WALLET_SRC, test: w.RX_TEST, toast: say,
      theme: { bg: '#f3f6f3', head: '#d9efe3', card: '#ffffff', dim: '#e6efe9', ink: '#14231b', soft: '#55675d', acc: '#0F8A55', acci: '#fff', accd: '#0a5f3a', ok: '#0a7a49' },
      onChange: () => {
        rev++;
        listeners.forEach((f) => f());
      },
      items: [
        { id: 'dvojni_kovanci', gem: 1, icon: svg('<circle cx="21" cy="30" r="15" fill="#e5b23a"/><circle cx="34" cy="23" r="15" fill="#ffe08a" stroke="#a8700e" stroke-width="2"/><text x="34" y="29" text-anchor="middle" font-size="16" font-weight="800" fill="#5b3a06">2x</text>'),
          t: { sl: ['Dvojni kovanci', 'Naslednja seja prinese dvakrat več kovancev v denarnico.'], en: ['Double coins', 'Your next session pays twice the wallet coins.'] },
          wait: { sl: 'boljša školjka v tržnici prinese več', en: 'a better toilet in the market pays more' },
          ready: () => !boosted() || (lang() === 'sl' ? 'Dvojni kovanci že čakajo na naslednjo sejo.' : 'Double coins are already waiting for your next session.'),
          give: () => localStorage.setItem(BOOST, '1') },
        { id: 'neon_obroba', gem: 4, once: true, days: 7, toggle: true, icon: svg('<ellipse cx="27" cy="30" rx="20" ry="13" fill="none" stroke="#22d3ee" stroke-width="6"/><ellipse cx="27" cy="30" rx="20" ry="13" fill="none" stroke="#fff" stroke-width="1.500"/>'),
          t: { sl: ['Neon obroba', 'Deska tvoje školjke sveti v neonu.'], en: ['Neon rim', 'Your toilet seat glows in neon.'] } },
        { id: 'diamantna_krona', gem: 6, once: true, days: 14, toggle: true, icon: svg('<path d="M8 42L5 18l12 9L27 10l10 17 12-9-3 24z" fill="#7dd3fc" stroke="#0369a1" stroke-width="2" stroke-linejoin="round"/><path d="M27 22l5 6-5 7-5-7z" fill="#fff"/>'),
          t: { sl: ['Diamantna krona', 'Krona nad školjko je iz diamantov.'], en: ['Diamond crown', 'The crown above your toilet is made of diamonds.'] } },
      ],
    });
  } catch (e) {
    shop = null;
    console.warn('RXShop', e);
  }
}
export const openRx = (): void => shop?.open('shop');
export const rxEarn = (n: number): void => {
  if (n > 0) shop?.earn(n);
};
export const rxBig = (id: string): void => shop?.big(id);
const sub = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};
/** Ponovno izriše komponento, ko se trgovina spremeni. */
export function useRx(): { ready: boolean; on: (id: string) => boolean } {
  useSyncExternalStore(sub, () => rev, () => 0);
  return { ready: !!shop, on: (id) => !!shop?.active(id) };
}

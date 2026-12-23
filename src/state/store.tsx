import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ACHIEVEMENTS, newlyUnlocked, type AchievementContext } from '../lib/achievements';
import {
  INVITE_BONUS_EUR,
  MAX_LEVEL,
  SHARE_BONUS_EUR,
  buyStatus,
  levelFor,
  priceIn,
  toiletById,
  totalXp,
  walletBalance,
  type LevelInfo,
} from '../lib/economy';
import { localeFor, translator } from '../lib/i18n';
import { ratePerSecond } from '../lib/salary';
import { initRx, rxBig, rxEarn, takeBoost } from '../lib/rx';
import { playCoin, playFanfare, playFlush, playPause, playStart } from '../lib/sound';
import { STORAGE_KEY, defaultData, load, sanitize, save, uid, type AppData, type Profile, type Settings } from '../lib/storage';
import {
  MIN_SESSION_MS,
  createSession,
  finishSession,
  pauseSession,
  resumeSession,
  type FinishedSession,
} from '../lib/timer';

export interface Toast {
  id: string;
  kind: 'achievement' | 'info' | 'level';
  achievementId?: string;
  level?: number;
  text?: string;
}

export interface FinishResult {
  session: FinishedSession | null;
  achievements: string[];
}

function achievementContext(data: AppData): AchievementContext {
  const currency = data.profile?.currency;
  return {
    sessions: data.sessions,
    totalEarned: data.sessions.filter((s) => s.currency === currency).reduce((a, s) => a + s.earned, 0),
    profileComplete: !!(data.profile?.name.trim() && data.profile?.jobTitle.trim()),
    ownedToilets: data.purchases.map((p) => p.id),
    bonusReasons: data.bonuses.map((b) => b.reason),
  };
}

export function playerLevel(data: AppData): LevelInfo {
  return levelFor(totalXp(data.sessions, Object.keys(data.unlocked).length));
}

export function wallet(data: AppData): number {
  return data.profile ? walletBalance(data.sessions, data.purchases, data.profile.currency, data.bonuses) : 0;
}

/** Adds any achievements the data now qualifies for. Returns the new data and the new ids. */
function withAchievements(data: AppData, now: number): [AppData, string[]] {
  const ids = newlyUnlocked(achievementContext(data), data.unlocked);
  if (!ids.length) return [data, ids];
  const unlocked = { ...data.unlocked };
  for (const id of ids) unlocked[id] = now;
  return [{ ...data, unlocked }, ids];
}

function useStoreValue() {
  const [data, setData] = useState<AppData>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  const lang = data.settings.lang;
  const i18n = useMemo(() => translator(lang), [lang]);
  const locale = localeFor(lang);

  // Persist on every change.
  useEffect(() => {
    setSaveFailed(!save(data));
  }, [data]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setData(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const sound = data.settings.sound;
  const sfx = useCallback((fn: () => void) => {
    if (dataRef.current.settings.sound) {
      try {
        fn();
      } catch {
        /* audio is optional */
      }
    }
  }, []);

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = uid();
    setToasts((list) => [...list, { ...t, id }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 4200);
  }, []);

  // RAXDEV trgovina: jezik bere sproti, sporočila gredo v običajna obvestila
  useEffect(() => {
    initRx(() => dataRef.current.settings.lang, (text) => pushToast({ kind: 'info', text }));
  }, [pushToast]);

  const dismissToast = useCallback((id: string) => setToasts((list) => list.filter((x) => x.id !== id)), []);

  const announce = useCallback(
    (ids: string[]) => {
      if (!ids.length) return;
      sfx(playFanfare);
      ids.forEach((id, i) => setTimeout(() => pushToast({ kind: 'achievement', achievementId: id }), i * 700));
    },
    [pushToast, sfx],
  );

  /** Applies an update and checks achievements in one step. */
  const commit = useCallback(
    (fn: (d: AppData) => AppData, opts: { announce?: boolean; quiet?: boolean } = { announce: true }): string[] => {
      const before = playerLevel(dataRef.current).level;
      const [next, ids] = withAchievements(fn(dataRef.current), Date.now());
      dataRef.current = next;
      setData(next);
      if (opts.announce !== false) announce(ids);
      const after = playerLevel(next).level;
      // uvoz podatkov ne prinese mRX
      if (!opts.quiet) {
        rxEarn(ids.length * 150 + Math.max(0, after - before) * 200);
        if (after >= MAX_LEVEL && next.profile) rxBig('najvisja_raven');
      }
      if (after > before && next.profile) {
        setTimeout(() => {
          sfx(playFanfare);
          pushToast({ kind: 'level', level: after });
        }, opts.announce === false ? 1400 : 300 + ids.length * 700);
      }
      return ids;
    },
    [announce, pushToast, sfx],
  );

  const actions = useMemo(
    () => ({
      completeOnboarding(p: Omit<Profile, 'createdAt'>) {
        commit((d) => {
          const welcome =
            d.invitedBy && !d.bonuses.some((b) => b.reason === 'invite')
              ? [{ reason: 'invite' as const, amount: priceIn(p.currency, INVITE_BONUS_EUR), currency: p.currency, at: Date.now(), from: d.invitedBy }]
              : [];
          return { ...d, profile: { ...p, createdAt: Date.now() }, bonuses: [...d.bonuses, ...welcome] };
        });
      },
      /** Remembers who sent the invite link. Only before onboarding, and only the first one. */
      setInvitedBy(code: string) {
        const d = dataRef.current;
        if (d.profile || d.invitedBy) return;
        const next = { ...d, invitedBy: code };
        dataRef.current = next;
        setData(next);
      },
      /** Pays the one-time invite bonus to the sender. Returns the amount, or 0 if already paid. */
      rewardShare(): number {
        const d = dataRef.current;
        if (!d.profile || d.bonuses.some((b) => b.reason === 'share')) return 0;
        const amount = priceIn(d.profile.currency, SHARE_BONUS_EUR);
        commit((x) => ({ ...x, bonuses: [...x.bonuses, { reason: 'share', amount, currency: x.profile!.currency, at: Date.now() }] }));
        sfx(playCoin);
        return amount;
      },
      updateProfile(patch: Partial<Profile>) {
        commit((d) => (d.profile ? { ...d, profile: { ...d.profile, ...patch } } : d));
      },
      updateSettings(patch: Partial<Settings>) {
        setData((d) => {
          const next = { ...d, settings: { ...d.settings, ...patch } };
          dataRef.current = next;
          return next;
        });
      },
      start() {
        const d = dataRef.current;
        if (!d.profile || d.active) return;
        const rate = ratePerSecond(d.profile);
        const owned = d.equipped === 'classic' || d.purchases.some((p) => p.id === d.equipped);
        const toilet = toiletById(owned ? d.equipped : 'classic');
        const boost = takeBoost();
        commit((x) => ({
          ...x,
          active: createSession(Date.now(), uid(), rate, d.profile!.currency, toilet.multiplier * boost, toilet.id),
        }));
        sfx(playStart);
      },
      pause() {
        commit((x) => (x.active ? { ...x, active: pauseSession(x.active, Date.now()) } : x));
        sfx(playPause);
      },
      resume() {
        commit((x) => (x.active ? { ...x, active: resumeSession(x.active, Date.now()) } : x));
        sfx(playStart);
      },
      finish(): FinishResult {
        const d = dataRef.current;
        if (!d.active) return { session: null, achievements: [] };
        const session = finishSession(d.active, Date.now());
        if (session.durationMs < MIN_SESSION_MS) {
          commit((x) => ({ ...x, active: null }));
          return { session: null, achievements: [] };
        }
        sfx(playFlush);
        rxEarn(Math.min(30, Math.floor(session.durationMs / 60_000)) * 20);
        const ids = commit((x) => ({ ...x, active: null, sessions: [...x.sessions, session] }), { announce: false });
        if (ids.length) sfx(() => setTimeout(playFanfare, 900));
        return { session, achievements: ids };
      },
      /** Buys a toilet with wallet coins and equips it. Returns false if not allowed. */
      buy(id: string): boolean {
        const d = dataRef.current;
        if (!d.profile) return false;
        const toilet = toiletById(id);
        const status = buyStatus(toilet, d.purchases.map((p) => p.id), playerLevel(d).level, wallet(d), d.profile.currency);
        if (status !== 'ok') return false;
        const price = priceIn(d.profile.currency, toilet.priceEur);
        commit((x) => ({
          ...x,
          purchases: [...x.purchases, { id, price, currency: x.profile!.currency, at: Date.now() }],
          equipped: id,
        }));
        sfx(playFlush);
        return true;
      },
      equip(id: string) {
        commit((x) => (id === 'classic' || x.purchases.some((p) => p.id === id) ? { ...x, equipped: id } : x));
        sfx(playPause);
      },
      discard() {
        commit((x) => ({ ...x, active: null }));
      },
      deleteSession(id: string) {
        commit((x) => ({ ...x, sessions: x.sessions.filter((s) => s.id !== id) }));
      },
      importData(raw: unknown): boolean {
        if (typeof raw !== 'object' || raw === null || (raw as { version?: unknown }).version !== 1) return false;
        const clean = sanitize(raw);
        commit(() => clean, { announce: false, quiet: true });
        return true;
      },
      reset() {
        const fresh = { ...defaultData(), settings: dataRef.current.settings };
        dataRef.current = fresh;
        setData(fresh);
      },
      coin() {
        sfx(playCoin);
      },
    }),
    [commit, sfx],
  );

  return {
    data,
    toasts,
    dismissToast,
    pushToast,
    saveFailed,
    actions,
    lang,
    locale,
    sound,
    ...i18n,
    achievementContext: achievementContext(data),
    level: playerLevel(data),
    balance: wallet(data),
    totalAchievements: ACHIEVEMENTS.length,
  };
}

type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore outside provider');
  return s;
}

import { AnimatePresence, motion } from 'framer-motion';
import { ChartColumn, History as HistoryIcon, Moon, ShoppingBag, Sun, Timer, Trophy, User } from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import { Wordmark } from './components/Brand';
import { Toasts } from './components/Toasts';
import { useApplyTheme } from './lib/hooks';
import type { Key } from './lib/i18n';
import { parseInvite } from './lib/economy';
import { isRunning } from './lib/timer';
import { Awards } from './pages/Awards';
import { History } from './pages/History';
import { Landing } from './pages/Landing';
import { Meter } from './pages/Meter';
import { Onboarding } from './pages/Onboarding';
import { Profile } from './pages/Profile';
import { Shop } from './pages/Shop';
import { Stats } from './pages/Stats';
import { useStore } from './state/store';

type Tab = 'meter' | 'stats' | 'shop' | 'awards' | 'history' | 'profile';
const TABS: { id: Tab; icon: ComponentType<{ size?: number; strokeWidth?: number }>; label: Key }[] = [
  { id: 'meter', icon: Timer, label: 'navMeter' },
  { id: 'stats', icon: ChartColumn, label: 'navStats' },
  { id: 'shop', icon: ShoppingBag, label: 'navShop' },
  { id: 'awards', icon: Trophy, label: 'navAwards' },
  { id: 'history', icon: HistoryIcon, label: 'navHistory' },
  { id: 'profile', icon: User, label: 'navProfile' },
];

interface Route {
  page: 'landing' | 'app';
  tab: Tab;
}

/** Accepts "#app-stats" (current) and "#/app/stats" (older links). */
function parse(hash: string): Route {
  const [page, tab] = hash.replace(/^#\/?/, '').split(/[/-]/);
  const t = TABS.find((x) => x.id === tab)?.id ?? 'meter';
  return { page: page === 'app' ? 'app' : 'landing', tab: t };
}

function useHashRoute() {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (hash: string) => {
    if (window.location.hash !== hash) window.location.hash = hash;
    window.scrollTo({ top: 0 });
  };
  return { route, go };
}

export default function App() {
  const { data, t, lang, actions } = useStore();
  const dark = useApplyTheme(data.settings.theme);
  const { route, go } = useHashRoute();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // "#invite-Janez" links: remember who invited this visitor (pays the welcome bonus after setup).
  useEffect(() => {
    const code = parseInvite(window.location.hash);
    if (code) actions.setInvitedBy(code);
  }, [route, actions]);

  if (route.page === 'landing') {
    return (
      <>
        <Landing openApp={() => go('#app')} hasProfile={!!data.profile} />
        <Toasts />
      </>
    );
  }

  if (!data.profile) {
    return (
      <>
        <Onboarding />
        <Toasts />
      </>
    );
  }

  const live = !!data.active;
  const running = !!data.active && isRunning(data.active);
  const setTab = (tab: Tab) => go(`#app-${tab}`);

  return (
    <div className="tiles min-h-dvh">
      <Toasts />
      <div className="mx-auto flex max-w-5xl">
        {/* Side rail on larger screens */}
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 px-4 py-6 md:flex">
          <button onClick={() => go('#home')} className="mb-6 self-start rounded-xl px-2" aria-label="LooLoot">
            <Wordmark size={40} />
          </button>
          {TABS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={route.tab === id ? 'page' : undefined}
              className={`relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left font-medium transition-colors ${
                route.tab === id ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {route.tab === id && (
                <motion.span layoutId="rail" className="absolute inset-0 rounded-2xl bg-surface-2" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <span className="relative">
                <Icon size={20} />
              </span>
              <span className="relative">{t(label)}</span>
              {id === 'meter' && live && (
                <span className={`relative ml-auto h-2 w-2 rounded-full ${running ? 'animate-pulse bg-money' : 'bg-gold'}`} />
              )}
            </button>
          ))}
        </aside>

        <main className="min-w-0 flex-1 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-32 md:px-8 md:pt-8 md:pb-12">
          <div className="mx-auto max-w-md md:max-w-xl">
            {/* RAXDEV app bar: logo lockup left, quick toggles right */}
            <div className="mb-5 flex items-center justify-between gap-2 md:hidden">
              <button onClick={() => go('#home')} aria-label="LooLoot" className="rounded-2xl">
                <Wordmark size={40} />
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => actions.updateSettings({ theme: dark ? 'light' : 'dark' })}
                  aria-label={t('theme')}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink"
                >
                  {dark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button
                  onClick={() => actions.updateSettings({ lang: lang === 'en' ? 'sl' : 'en' })}
                  aria-label={t('language')}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-sm font-bold text-ink"
                >
                  {lang === 'en' ? 'EN' : 'SL'}
                </button>
                <button
                  onClick={() => setTab('profile')}
                  aria-label={t('navProfile')}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink"
                >
                  <User size={18} />
                </button>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={route.tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {route.tab === 'meter' && !(data.profile.monthlySalary > 0) && (
                  <button onClick={() => setTab('profile')} className="mb-4 w-full rounded-2xl border border-gold bg-surface-2 px-4 py-3 text-left font-medium text-ink">
                    {t('salaryMissing')}
                  </button>
                )}
                {route.tab === 'meter' && <Meter openShop={() => setTab('shop')} />}
                {route.tab === 'shop' && <Shop />}
                {route.tab === 'stats' && <Stats />}
                {route.tab === 'history' && <History goToMeter={() => setTab('meter')} />}
                {route.tab === 'awards' && <Awards dark={dark} />}
                {route.tab === 'profile' && <Profile />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Bottom tab bar on phones */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/85 backdrop-blur-xl safe-bottom md:hidden"
        aria-label="Main"
      >
        <div className="mx-auto grid max-w-md grid-cols-6 px-1 pt-2">
          {TABS.map(({ id, icon: Icon, label }) => {
            const on = route.tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex min-w-0 flex-col items-center gap-1 rounded-2xl py-1.5 text-[10.5px] font-medium transition-colors ${
                  on ? 'text-ink' : 'text-muted'
                }`}
              >
                <span className="relative grid h-8 w-12 place-items-center">
                  {on && (
                    <motion.span
                      layoutId="tabpill"
                      className="absolute inset-0 rounded-full bg-money/15"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className={`relative ${on ? 'text-money' : ''}`}>
                    <Icon size={21} strokeWidth={on ? 2.4 : 2} />
                  </span>
                  {id === 'meter' && live && (
                    <span className={`absolute top-0.5 right-2 h-2 w-2 rounded-full ring-2 ring-bg ${running ? 'bg-money' : 'bg-gold'}`} />
                  )}
                </span>
                <span className="max-w-full truncate px-0.5">{t(label)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Flag, Gift, Pause, Play, Sparkles, Trash2 } from 'lucide-react';
import { InviteSheet } from '../components/Invite';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Toilet } from '../components/Brand';
import { LEVEL_TITLES, sessionXp, toiletById } from '../lib/economy';
import { RollingNumber } from '../components/RollingNumber';
import { Sheet } from '../components/ui';
import { achievementById } from '../lib/achievements';
import { formatMoney, moneyParts } from '../lib/format';
import { useNow } from '../lib/hooks';
import { ratePerMinute } from '../lib/salary';
import { currentStreak, summarize, startOfDay } from '../lib/stats';
import { coinsSoFar, earnedSoFar, elapsedMs, formatDuration, isRunning, type FinishedSession } from '../lib/timer';
import { useStore, type FinishResult } from '../state/store';

const R = 120;
const C = 2 * Math.PI * R;

function greetingKey(h: number) {
  return h < 12 ? 'goodMorning' : h < 18 ? 'goodAfternoon' : 'goodEvening';
}

export function Meter({ openShop }: { openShop: () => void }) {
  const { data, t, actions, locale, lang, messages, level, balance } = useStore();
  const profile = data.profile!;
  const active = data.active;
  const running = !!active && isRunning(active);
  const now = useNow(running);
  const [result, setResult] = useState<FinishResult | null>(null);
  const [tooShort, setTooShort] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  const elapsed = active ? elapsedMs(active, now) : 0;
  const salary = active ? earnedSoFar(active, now) : 0;
  const multiplier = active?.multiplier ?? 1;
  const earned = active ? coinsSoFar(active, now) : 0;
  const currency = active?.currency ?? profile.currency;
  const parts = moneyParts(earned, currency, locale, 2);
  const micro = earned.toFixed(4).slice(-2);
  const equipped = toiletById(active?.toilet ?? data.equipped);
  const progress = (elapsed % 60_000) / 60_000;

  // Coin chime each time a whole unit of currency is earned.
  const lastUnit = useRef(Math.floor(earned));
  useEffect(() => {
    const unit = Math.floor(earned);
    if (unit > lastUnit.current && running) actions.coin();
    lastUnit.current = unit;
  }, [earned, running, actions]);

  // Live earnings in the tab title.
  useEffect(() => {
    document.title = active ? `${formatMoney(earned, currency, locale)} · LooLoot` : 'LooLoot';
  }, [active, earned, currency, locale]);
  useEffect(() => () => void (document.title = 'LooLoot'), []);

  const messageIndex = Math.floor(elapsed / 20_000) % messages.length;

  const todays = useMemo(() => {
    const mine = data.sessions.filter((s) => s.currency === profile.currency);
    return {
      today: summarize(mine, startOfDay(Date.now())),
      streak: currentStreak(data.sessions, Date.now()),
    };
  }, [data.sessions, profile.currency]);

  const finish = () => {
    const r = actions.finish();
    if (r.session) setResult(r);
    else {
      setTooShort(true);
      setTimeout(() => setTooShort(false), 2600);
    }
  };

  const hour = new Date(now).getHours();
  const name = profile.name || t('colleague');

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl">{profile.avatar}</span>
          <div className="min-w-0">
            <div className="text-sm text-muted">{t(greetingKey(hour))},</div>
            <div className="truncate font-display text-lg font-bold">{name}</div>
          </div>
        </div>
        <div className="rounded-full bg-surface-2 px-3 py-1.5 text-sm">
          <span className="num font-bold text-money">{formatMoney(ratePerMinute(profile), profile.currency, locale)}</span>
          <span className="text-muted"> / min</span>
        </div>
        <span data-rx-slot />
      </header>

      <button onClick={openShop} className="panel flex items-center gap-3 rounded-3xl px-4 py-3 text-left">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold">
          <Sparkles size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate font-semibold">
              {t('levelN', { n: level.level })} <span className="font-normal text-muted">{LEVEL_TITLES[lang][level.level - 1]}</span>
            </span>
            <span className="num shrink-0 font-bold text-money">{formatMoney(balance, profile.currency, locale)}</span>
          </span>
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-2">
            <span className="block h-full rounded-full bg-gradient-to-r from-money to-gold" style={{ width: `${level.progress * 100}%` }} />
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </button>

      <section className="panel relative overflow-hidden rounded-[36px] px-5 pt-6 pb-6">
        <div className="relative mx-auto aspect-square w-full max-w-[19rem]">
          <svg viewBox="0 0 280 280" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            {Array.from({ length: 60 }, (_, i) => {
              const a = (i / 60) * Math.PI * 2;
              const long = i % 5 === 0;
              const r1 = 136;
              const r2 = long ? 128 : 132;
              return (
                <line
                  key={i}
                  x1={140 + r1 * Math.cos(a)}
                  y1={140 + r1 * Math.sin(a)}
                  x2={140 + r2 * Math.cos(a)}
                  y2={140 + r2 * Math.sin(a)}
                  stroke={active && i / 60 <= progress ? 'var(--money)' : 'var(--line)'}
                  strokeWidth={long ? 2 : 1}
                />
              );
            })}
            <circle cx="140" cy="140" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
            {active && (
              <circle
                cx="140"
                cy="140"
                r={R}
                fill="none"
                stroke="url(#meterGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - progress)}
              />
            )}
            <defs>
              <linearGradient id="meterGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="var(--money)" />
                <stop offset="1" stopColor="var(--gold)" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
            <AnimatePresence mode="wait" initial={false}>
              {!active ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  className="flex flex-col items-center"
                >
                  <Toilet mine variant={equipped.id} className="w-32" />
                  <div className="mt-2 font-display text-lg font-bold">{t('ready')}</div>
                  <div className="text-sm text-muted">{t('readyBody')}</div>
                </motion.div>
              ) : (
                <motion.div
                  key="live"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  className="flex flex-col items-center"
                >
                  <div className={`mb-2 flex items-center gap-1.5 text-sm font-medium ${running ? 'text-money' : 'text-gold'}`}>
                    <span className={`h-2 w-2 rounded-full ${running ? 'animate-pulse bg-money' : 'bg-gold'}`} />
                    {running ? t('earningNow') : t('paused')}
                  </div>
                  <div className="flex items-start font-extrabold tracking-[-0.04em]" aria-live="off">
                    {parts.prefix && <span className="num mt-[0.35em] mr-1 text-[1.4rem] text-muted">{parts.prefix}</span>}
                    <RollingNumber value={parts.number} className="text-[clamp(2.75rem,15vw,4.25rem)]" />
                    <span className="num mt-[0.3em] ml-0.5 text-lg text-muted">{micro}</span>
                    {parts.suffix && <span className="num mt-[0.35em] ml-1 text-[1.4rem] text-muted">{parts.suffix}</span>}
                  </div>
                  <div className="num mt-2 text-lg text-muted">{formatDuration(elapsed)}</div>
                  {multiplier > 1 && (
                    <div className="mt-1 text-xs text-muted">
                      {t('salaryPart', { amount: formatMoney(salary, currency, locale) })} ·{' '}
                      <span className="font-semibold text-gold">{t('bonusX', { x: multiplier.toLocaleString(locale) })}</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-2 min-h-12 text-center">
          <AnimatePresence mode="wait">
            {tooShort ? (
              <motion.p key="short" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-gold">
                {t('tooShort')}
              </motion.p>
            ) : active ? (
              <motion.p
                key={messageIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mx-auto max-w-xs text-sm text-pretty text-muted"
              >
                {messages[messageIndex]}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="mt-3 flex items-center gap-3">
          {!active ? (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={actions.start}
              className="btn-money flex w-full items-center justify-center gap-2 rounded-full py-4 font-display text-lg font-bold"
            >
              <Play size={20} fill="currentColor" /> {t('start')}
            </motion.button>
          ) : (
            <>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={running ? actions.pause : actions.resume}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-surface-2 py-4 font-display text-lg font-bold"
              >
                {running ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                {running ? t('pause') : t('resume')}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={finish}
                className="btn-money flex flex-1 items-center justify-center gap-2 rounded-full py-4 font-display text-lg font-bold"
              >
                <Flag size={20} /> {t('finish')}
              </motion.button>
            </>
          )}
        </div>
        {active && (
          <div className="mt-3 flex justify-center">
            {confirmDiscard ? (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted">{t('discardConfirm')}</span>
                <button
                  className="rounded-full bg-danger/15 px-3 py-1 font-semibold text-danger"
                  onClick={() => {
                    actions.discard();
                    setConfirmDiscard(false);
                  }}
                >
                  {t('discard')}
                </button>
                <button className="px-2 py-1 text-muted" onClick={() => setConfirmDiscard(false)}>
                  {t('cancel')}
                </button>
              </div>
            ) : (
              <button onClick={() => setConfirmDiscard(true)} className="flex items-center gap-1.5 px-3 py-1 text-sm text-muted hover:text-danger">
                <Trash2 size={15} /> {t('discard')}
              </button>
            )}
          </div>
        )}
      </section>

      <section className="grid grid-cols-3 gap-3">
        <Mini label={t('today')} value={formatMoney(todays.today.earned, profile.currency, locale)} accent />
        <Mini label={t('sessions')} value={String(todays.today.count)} />
        <Mini label={t('streak')} value={`${todays.streak} 🔥`} />
      </section>

      <button onClick={() => setInviteOpen(true)} className="panel flex items-center gap-3 rounded-3xl px-4 py-3.5 text-left">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-money/15 text-money">
          <Gift size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display font-bold">{t('inviteTitle')}</span>
          <span className="block text-sm text-muted">{t('inviteCardBody')}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </button>

      <p className="text-center text-xs text-muted">{t('backgroundNote')}</p>

      <FinishSheet
        result={result}
        onClose={() => setResult(null)}
        lang={lang}
        onInvite={() => {
          setResult(null);
          setInviteOpen(true);
        }}
      />
      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}

function Mini({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="panel rounded-3xl px-3.5 py-3">
      <div className="truncate text-xs text-muted">{label}</div>
      <div className={`num mt-0.5 truncate text-lg font-bold ${accent ? 'text-money' : ''}`}>{value}</div>
    </div>
  );
}

function FinishSheet({
  result,
  onClose,
  lang,
  onInvite,
}: {
  result: FinishResult | null;
  onClose: () => void;
  lang: 'en' | 'sl';
  onInvite: () => void;
}) {
  const { t, locale } = useStore();
  const s: FinishedSession | null = result?.session ?? null;
  return (
    <Sheet open={!!s} onClose={onClose} label={t('sessionBanked')}>
      {s && result && (
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.4, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className="grid h-20 w-20 place-items-center rounded-[28px] bg-money/15 text-4xl"
          >
            💸
          </motion.div>
          <h2 className="mt-4 font-display text-2xl font-extrabold">{t('sessionBanked')}</h2>
          <div className="num mt-3 text-5xl font-extrabold tracking-tight text-money">+{formatMoney(s.coins ?? s.earned, s.currency, locale)}</div>
          <div className="text-sm text-muted">{t('toWallet')}</div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
            <span className="num rounded-full bg-surface-2 px-3 py-1">{formatDuration(s.durationMs)}</span>
            <span className="num rounded-full bg-gold/15 px-3 py-1 font-bold text-gold">+{sessionXp(s)} XP</span>
            {(s.coins ?? s.earned) > s.earned + 1e-9 && (
              <span className="num rounded-full bg-surface-2 px-3 py-1">{t('salaryPart', { amount: formatMoney(s.earned, s.currency, locale) })}</span>
            )}
          </div>

          {result.achievements.length > 0 && (
            <div className="mt-6 w-full text-left">
              <div className="mb-2 text-sm font-semibold text-muted">{t('newAwards')}</div>
              <div className="flex flex-col gap-2">
                {result.achievements.map((id, i) => {
                  const a = achievementById(id)!;
                  return (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.12 }}
                      className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5"
                    >
                      <span className="text-2xl">{a.emoji}</span>
                      <span>
                        <span className="block font-display font-bold">{a.title[lang]}</span>
                        <span className="block text-xs text-muted">{a.description[lang]}</span>
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
          <button onClick={onClose} className="btn-money mt-6 w-full rounded-full py-3.5 font-display text-lg font-bold">
            {t('done')}
          </button>
          <button onClick={onInvite} className="mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold text-money">
            <Gift size={18} /> {t('inviteTitle')}
          </button>
        </div>
      )}
    </Sheet>
  );
}

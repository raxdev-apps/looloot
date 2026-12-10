import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyRoll } from '../components/Brand';
import { formatMoney } from '../lib/format';
import { groupByDay, startOfDay, addDays } from '../lib/stats';
import { formatDurationShort } from '../lib/timer';
import { useStore } from '../state/store';

export function History({ goToMeter }: { goToMeter: () => void }) {
  const { data, t, locale, actions } = useStore();
  const [confirm, setConfirm] = useState<string | null>(null);
  const groups = useMemo(() => groupByDay(data.sessions), [data.sessions]);
  const today = startOfDay(Date.now());

  const dayLabel = (start: number) => {
    if (start === today) return t('periodToday');
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (start === addDays(today, -1)) return rtf.format(-1, 'day').replace(/^./, (c) => c.toUpperCase());
    return new Date(start).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const time = (ts: number) => new Date(ts).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

  if (!groups.length) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('historyTitle')}</h1>
        <div className="panel flex flex-col items-center rounded-[32px] px-6 py-10 text-center">
          <EmptyRoll className="w-48" />
          <h2 className="mt-4 font-display text-xl font-bold">{t('historyEmpty')}</h2>
          <p className="mt-1 max-w-xs text-sm text-muted">{t('historyEmptyBody')}</p>
          <button onClick={goToMeter} className="btn-money mt-6 rounded-full px-6 py-3 font-display font-bold">
            {t('goToMeter')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('historyTitle')}</h1>
      {groups.map((g) => {
        const total = g.sessions.filter((s) => s.currency === data.profile?.currency).reduce((a, s) => a + s.earned, 0);
        return (
          <section key={g.key}>
            <div className="mb-2 flex items-baseline justify-between px-1">
              <h2 className="font-display font-bold">{dayLabel(g.start)}</h2>
              <span className="num text-sm font-semibold text-money">{formatMoney(total, data.profile!.currency, locale)}</span>
            </div>
            <ul className="panel divide-y divide-line overflow-hidden rounded-3xl">
              <AnimatePresence initial={false}>
                {g.sessions.map((s) => (
                  <motion.li
                    key={s.id}
                    layout
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 px-4 py-3.5"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-surface-2 text-lg">🧻</span>
                    <div className="min-w-0 flex-1">
                      <div className="num font-semibold">
                        {time(s.startedAt)}–{time(s.endedAt)}
                      </div>
                      <div className="text-xs text-muted">
                        {formatDurationShort(s.durationMs)}
                        {s.pauses > 0 && <span> · {t('pausesN', { n: s.pauses })}</span>}
                      </div>
                    </div>
                    <div className="num text-right font-bold">{formatMoney(s.earned, s.currency, locale)}</div>
                    {confirm === s.id ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            actions.deleteSession(s.id);
                            setConfirm(null);
                          }}
                          className="rounded-full bg-danger/15 px-3 py-1.5 text-xs font-semibold text-danger"
                        >
                          {t('delete')}
                        </button>
                        <button onClick={() => setConfirm(null)} className="rounded-full px-2 py-1.5 text-xs text-muted">
                          {t('cancel')}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirm(s.id)}
                        aria-label={t('delete')}
                        className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        );
      })}
    </div>
  );
}

import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyRoll } from '../components/Brand';
import { EarningsChart } from '../components/EarningsChart';
import { RollingNumber } from '../components/RollingNumber';
import { Segmented } from '../components/ui';
import { formatMoney, moneyParts } from '../lib/format';
import { projectYearly } from '../lib/salary';
import { activeDayKeys, addDays, buckets, periodSummaries, startOfDay, summarize, type ChartRange } from '../lib/stats';
import { formatDurationShort } from '../lib/timer';
import { useStore } from '../state/store';

type Period = 'today' | 'week' | 'month' | 'year';

export function Stats() {
  const { data, t, locale } = useStore();
  const profile = data.profile!;
  const [period, setPeriod] = useState<Period>('week');
  const [range, setRange] = useState<ChartRange>('week');

  const mine = useMemo(() => data.sessions.filter((s) => s.currency === profile.currency), [data.sessions, profile.currency]);
  const other = data.sessions.length - mine.length;
  const p = useMemo(() => periodSummaries(mine, Date.now()), [mine]);
  const chart = useMemo(() => buckets(mine, range, Date.now()), [mine, range]);

  const projection = useMemo(() => {
    const from = addDays(startOfDay(Date.now()), -29);
    const recent = mine.filter((s) => s.startedAt >= from);
    return projectYearly(summarize(recent).earned, activeDayKeys(recent).size, profile.daysPerWeek);
  }, [mine, profile.daysPerWeek]);

  const sel = p[period];
  const big = moneyParts(sel.earned, profile.currency, locale, 2);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('statsTitle')}</h1>

      <Segmented
        label={t('statsTitle')}
        value={period}
        onChange={setPeriod}
        size="sm"
        options={[
          { value: 'today', label: t('periodToday') },
          { value: 'week', label: t('periodWeek') },
          { value: 'month', label: t('periodMonth') },
          { value: 'year', label: t('periodYear') },
        ]}
      />

      <section className="panel rounded-[32px] p-5">
        <div className="text-sm text-muted">{t('earned')}</div>
        <div className="mt-1 flex items-start font-extrabold tracking-[-0.04em] text-money">
          {big.prefix && <span className="num mt-[0.2em] mr-1 text-2xl">{big.prefix}</span>}
          <RollingNumber value={big.number} className="text-5xl" />
          {big.suffix && <span className="num mt-[0.2em] ml-1 text-2xl">{big.suffix}</span>}
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
          <div>
            <dt className="text-xs text-muted">{t('timeOnThrone')}</dt>
            <dd className="num mt-0.5 text-lg font-bold">{formatDurationShort(sel.durationMs)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t('sessions')}</dt>
            <dd className="num mt-0.5 text-lg font-bold">{sel.count}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t('avgSession')}</dt>
            <dd className="num mt-0.5 text-lg font-bold">{sel.count ? formatDurationShort(sel.durationMs / sel.count) : '–'}</dd>
          </div>
        </dl>
      </section>

      <section className="panel rounded-[32px] p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">{t('chartTitle')}</h2>
        </div>
        <div className="mb-4">
          <Segmented
            label={t('chartTitle')}
            value={range}
            onChange={setRange}
            size="sm"
            options={[
              { value: 'week', label: t('range7') },
              { value: 'month', label: t('range30') },
              { value: 'year', label: t('range12') },
            ]}
          />
        </div>
        {mine.length ? (
          <EarningsChart key={range} data={chart} range={range} currency={profile.currency} locale={locale} sessionsLabel={t('sessions')} />
        ) : (
          <div className="flex flex-col items-center py-6 text-center">
            <EmptyRoll className="w-40" />
            <p className="mt-3 max-w-xs text-sm text-muted">{t('noData')}</p>
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3">
        <motion.div layout className="panel rounded-3xl p-4">
          <div className="text-xs text-muted">{t('projection')}</div>
          <div className="num mt-1 text-xl font-bold text-gold">{formatMoney(projection, profile.currency, locale, 0)}</div>
          <p className="mt-1 text-[11px] leading-snug text-muted">{t('projectionBody')}</p>
        </motion.div>
        <div className="panel rounded-3xl p-4">
          <div className="text-xs text-muted">{t('lifetime')}</div>
          <div className="num mt-1 text-xl font-bold">{formatMoney(p.all.earned, profile.currency, locale)}</div>
          <p className="mt-1 text-[11px] leading-snug text-muted">
            {t('sessions')}: {p.all.count}
            <br />
            {formatDurationShort(p.all.durationMs)}
          </p>
        </div>
      </section>

      {other > 0 && (
        <p className="flex items-start gap-2 text-xs text-muted">
          <Info size={14} className="mt-0.5 shrink-0" /> {t('otherCurrency', { n: other })}
        </p>
      )}
    </div>
  );
}

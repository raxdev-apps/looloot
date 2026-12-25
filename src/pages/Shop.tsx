import { Zn } from '../components/Zn';
import { motion } from 'framer-motion';
import { Check, Lock, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Toilet } from '../components/Brand';
import { LEVEL_TITLES, LEVEL_XP, MAX_LEVEL, TOILETS, buyStatus, priceIn, type Toilet as ToiletItem } from '../lib/economy';
import { formatMoney } from '../lib/format';
import { openRx, useRx } from '../lib/rx';
import { useStore } from '../state/store';

export function Shop() {
  const { data, t, lang, locale, level, balance, actions, pushToast } = useStore();
  const rx = useRx();
  const currency = data.profile!.currency;
  const owned = data.purchases.map((p) => p.id);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (!confirm) return;
    const id = setTimeout(() => setConfirm(null), 3500);
    return () => clearTimeout(id);
  }, [confirm]);

  const onBuy = (item: ToiletItem) => {
    if (confirm !== item.id) return setConfirm(item.id);
    setConfirm(null);
    if (actions.buy(item.id)) pushToast({ kind: 'info', text: `${t('bought')}: ${item.name[lang]}` });
  };

  const money = (n: number, d = 2) => formatMoney(n, currency, locale, d);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('shopTitle')}</h1>
        <p className="mt-1 text-sm text-muted">{t('shopLead')}</p>
      </div>

      <section className="panel rounded-[32px] p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-muted">{t('walletLabel')}</div>
            <div className="num mt-0.5 text-4xl font-extrabold tracking-tight text-money">{money(balance)}</div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-sm font-bold text-gold">
              <Sparkles size={14} /> {t('levelN', { n: level.level })}
            </div>
            <div className="mt-1 text-xs text-muted">{LEVEL_TITLES[lang][level.level - 1]}</div>
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(level.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-money to-gold"
            initial={{ width: 0 }}
            animate={{ width: `${level.progress * 100}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          />
        </div>
        <div className="mt-2 flex justify-between gap-3 text-xs text-muted">
          <span className="num">{level.xp} XP</span>
          <span>{level.next === null ? t('maxLevel') : t('xpToNext', { n: level.next - level.xp, l: level.level + 1 })}</span>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold">{t('ladderTitle')}</h2>
        <ol className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: MAX_LEVEL }, (_, i) => {
            const n = i + 1;
            const reached = level.level >= n;
            const unlock = TOILETS.find((x) => x.level === n && x.priceEur > 0 && (n > 1 || x.id === 'turbo'));
            return (
              <li
                key={n}
                className={`flex flex-col items-center rounded-2xl px-1 py-2.5 text-center ${
                  level.level === n ? 'bg-money/15 ring-1 ring-money' : reached ? 'bg-surface-2' : 'border border-dashed border-line'
                }`}
              >
                <span className={`num text-lg font-extrabold ${reached ? 'text-ink' : 'text-muted'}`}>{n}</span>
                <span className="num text-[10px] text-muted">{LEVEL_XP[i]} XP</span>
                <span className="mt-1 h-7">
                  {unlock ? (
                    <Toilet variant={unlock.id} crown={false} className={`h-7 w-8 ${reached ? '' : 'opacity-40 grayscale'}`} />
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-xs text-muted">{t('howXp')}</p>
      </section>

      <ul className="flex flex-col gap-3">
        {TOILETS.map((item) => {
          const status = buyStatus(item, owned, level.level, balance, currency);
          const price = priceIn(currency, item.priceEur);
          const isEquipped = data.equipped === item.id || (item.id === 'classic' && !TOILETS.some((x) => x.id === data.equipped));
          const gold = item.id === 'golden';
          return (
            <li
              key={item.id}
              className={`relative overflow-hidden rounded-[28px] border p-4 ${gold ? 'border-gold/50' : 'border-line'} ${
                status === 'locked' ? 'bg-transparent' : 'panel'
              }`}
              style={gold ? { background: 'linear-gradient(150deg, color-mix(in oklab, var(--gold) 20%, var(--surface)) 0%, var(--surface) 70%)' } : undefined}
            >
              <div className="flex gap-4">
                <div className="relative grid h-28 w-28 shrink-0 place-items-center rounded-3xl bg-surface-2">
                  <Toilet variant={item.id} crown={false} className={`h-24 w-24 ${status === 'locked' ? 'opacity-35 grayscale' : ''}`} />
                  {status === 'locked' && (
                    <span className="absolute grid h-10 w-10 place-items-center rounded-full bg-surface text-muted shadow-panel">
                      <Lock size={18} />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg leading-tight font-bold">{item.name[lang]}</h3>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${gold ? 'bg-gold/20 text-gold' : 'bg-money/15 text-money'}`}>
                      {t('earnsX', { x: item.multiplier.toLocaleString(locale) })}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{item.blurb[lang]}</p>
                  <div className="num mt-1.5 text-base font-bold">{item.priceEur === 0 ? t('freePrice') : money(price, 0)}</div>
                </div>
              </div>

              <div className="mt-3">
                {status === 'owned' ? (
                  isEquipped ? (
                    <div className="flex items-center justify-center gap-2 rounded-full bg-money/15 py-2.5 text-sm font-bold text-money">
                      <Check size={16} /> {t('equipped')}
                    </div>
                  ) : (
                    <button onClick={() => actions.equip(item.id)} className="w-full rounded-full bg-surface-2 py-2.5 text-sm font-bold">
                      {t('equip')}
                    </button>
                  )
                ) : status === 'locked' ? (
                  <div className="flex items-center justify-center gap-2 rounded-full border border-dashed border-line py-2.5 text-sm font-semibold text-muted">
                    <Lock size={15} /> {t('lockedLevel', { n: item.level })}
                  </div>
                ) : status === 'short' ? (
                  <div className="rounded-full bg-surface-2 py-2.5 text-center text-sm font-semibold text-muted">
                    {t('needMore', { amount: money(price - balance) })}
                  </div>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onBuy(item)}
                    className={`w-full rounded-full py-2.5 text-sm font-bold ${gold ? 'text-[#2a1c00]' : 'btn-money'}`}
                    style={gold ? { background: 'linear-gradient(180deg,#FFE88F,#E5B23A)' } : undefined}
                  >
                    {confirm === item.id ? t('confirmBuy', { price: money(price, 0) }) : t('buyFor', { price: money(price, 0) })}
                  </motion.button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="text-center text-xs text-muted">{t('walletNote')}</p>

      {rx.ready && (
        <button onClick={openRx} className="flex w-full items-center justify-between gap-3 rounded-[28px] border border-line p-4 text-left">
          <span>
            <span className="block font-display text-lg font-bold"><Zn t={lang === 'sl' ? '💎 RAXDEV trgovina' : '💎 RAXDEV shop'} /></span>
            <span className="block text-sm text-muted"><Zn t="mRX · RX · 💎" /></span>
          </span>
          <span className="rounded-full bg-surface-2 px-4 py-2.5 text-sm font-bold">{lang === 'sl' ? 'Odpri' : 'Open'}</span>
        </button>
      )}
    </div>
  );
}

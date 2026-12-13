import { motion } from 'framer-motion';
import { Award, ChartColumn, Check, Gift, Globe, Moon, Shield, Smartphone, Sparkles, Sun, Timer } from 'lucide-react';
import { InviteSheet } from '../components/Invite';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { LogoMark, Throne, Toilet, Wordmark } from '../components/Brand';
import { AppFooter } from '../components/Footer';
import { CURRENCY_RATE, INVITE_BONUS_EUR, TOILETS, priceIn } from '../lib/economy';
import { RollingNumber } from '../components/RollingNumber';
import { ACHIEVEMENTS } from '../lib/achievements';
import { CURRENCIES, CURRENCY_FLAGS, currencyLabel, currencySymbol, formatMoney, moneyParts } from '../lib/format';
import { useInstall, useNow } from '../lib/hooks';
import { ratePerMinute, ratePerSecond } from '../lib/salary';
import { useStore } from '../state/store';
import { TIER_COLOR } from './Awards';
import { HOSTED } from '../lib/env';

export function Landing({ openApp, hasProfile }: { openApp: () => void; hasProfile: boolean }) {
  const { t, list, data, actions, lang } = useStore();
  const install = useInstall();
  const [inviteOpen, setInviteOpen] = useState(false);
  const dark = data.settings.theme === 'dark' || (data.settings.theme === 'system' && document.documentElement.classList.contains('dark'));

  useEffect(() => {
    document.title = `LooLoot — ${t('tagline')}`;
  }, [t]);

  const features = [
    { icon: Timer, title: t('f1Title'), body: t('f1Body') },
    { icon: ChartColumn, title: t('f2Title'), body: t('f2Body') },
    { icon: Award, title: t('f3Title', { n: ACHIEVEMENTS.length }), body: t('f3Body') },
    { icon: Shield, title: t('f4Title'), body: t('f4Body') },
    { icon: Smartphone, title: t(HOSTED ? 'f5TitleWeb' : 'f5Title'), body: t(HOSTED ? 'f5BodyWeb' : 'f5Body') },
    { icon: Globe, title: t('f6Title'), body: t('f6Body') },
  ];

  return (
    <div className="tiles min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <a
            href="#home"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="LooLoot"
            className="rounded-2xl"
          >
            <Wordmark size={40} />
          </a>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => actions.updateSettings({ lang: lang === 'en' ? 'sl' : 'en' })}
              className="rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-ink"
              aria-label={t('language')}
            >
              {lang === 'en' ? 'SL' : 'EN'}
            </button>
            <button
              onClick={() => actions.updateSettings({ theme: dark ? 'light' : 'dark' })}
              className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
              aria-label={t('theme')}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <span data-rx-slot />
            <button onClick={openApp} className="btn-money ml-1 hidden rounded-full px-4 py-2 text-sm font-bold sm:block">
              {t('openApp')}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero: one orchestrated moment — the golden toilet stage with falling coins */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(40rem 32rem at 72% 42%, color-mix(in oklab, var(--gold) 26%, transparent), transparent 70%), radial-gradient(36rem 28rem at 15% 10%, color-mix(in oklab, var(--money) 18%, transparent), transparent 70%)',
            }}
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 pt-8 pb-16 md:min-h-[86vh] md:grid-cols-[1.05fr_1fr] md:pt-12">
            <div>
              {data.invitedBy && !hasProfile && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-5 flex items-center gap-3 rounded-2xl border border-money/40 bg-money/12 px-4 py-3 text-sm font-semibold"
                >
                  <Gift size={20} className="shrink-0 text-money" />
                  {t('invitedBanner', { name: data.invitedBy, amount: formatMoney(priceIn('EUR', INVITE_BONUS_EUR), 'EUR', lang === 'sl' ? 'sl-SI' : 'en-US', 0) })}
                </motion.div>
              )}
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/12 px-3 py-1.5 text-sm font-semibold text-gold"
              >
                <Sparkles size={15} /> {t('heroBadge')}
              </motion.span>
              <h1 className="mt-5 font-display text-[clamp(3.1rem,11vw,6.6rem)] leading-[0.9] font-extrabold tracking-[-0.05em]">
                {t('tagline')
                  .split(' ')
                  .map((w, i) => (
                    <Fragment key={i}>
                      <motion.span
                        className="inline-block"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.08 * i, ease: [0.2, 0.7, 0.2, 1] }}
                      >
                        {w}
                      </motion.span>{' '}
                    </Fragment>
                  ))}
              </h1>
              <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted">{t('heroLead')}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={openApp}
                  className="btn-money rounded-full px-8 py-4 font-display text-lg font-bold"
                >
                  {hasProfile ? t('openApp') : t('getStarted')}
                </motion.button>
                <button
                  onClick={() => setInviteOpen(true)}
                  className="flex items-center gap-2 rounded-full border border-line bg-surface/60 px-6 py-4 font-semibold backdrop-blur hover:bg-surface-2"
                >
                  <Gift size={18} /> {t('inviteTitle')}
                </button>
                {!HOSTED && install.canInstall && !install.installed && (
                  <button
                    onClick={() => void install.install()}
                    className="flex items-center gap-2 rounded-full border border-line px-6 py-4 font-semibold hover:bg-surface-2"
                  >
                    <Smartphone size={18} /> {t('installApp')}
                  </button>
                )}
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                {list(HOSTED ? 'heroChecksWeb' : 'heroChecks').map((x) => (
                  <li key={x} className="flex items-center gap-1.5">
                    <Check size={15} className="text-money" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <HeroStage />
          </div>
        </section>

        {/* Currency ribbon */}
        <section className="overflow-hidden border-y border-line bg-bg-2/70 py-5">
          <p className="mx-auto mb-3 max-w-6xl px-5 text-sm font-semibold text-muted">
            {t('currenciesTitle', { n: CURRENCIES.length })}
          </p>
          <div className="marquee gap-3">
            {[...CURRENCIES, ...CURRENCIES].map((c, i) => (
              <span
                key={i}
                className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-semibold"
                aria-hidden={i >= CURRENCIES.length}
              >
                <span>{CURRENCY_FLAGS[c]}</span>
                {c}
                <span className="font-normal text-muted">{currencySymbol(c, lang === 'sl' ? 'sl-SI' : 'en-US')}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Live demo with any currency */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <DemoMeter />
        </section>

        {/* How it works — a real sequence, so it is numbered */}
        <section className="border-y border-line bg-bg-2/60">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t('howTitle')}</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <li key={n} className="flex gap-4">
                  <span className="num grid h-10 w-10 shrink-0 place-items-center rounded-full bg-money text-lg font-extrabold text-money-ink">
                    {n}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold">{t(`how${n}Title` as 'how1Title')}</h3>
                    <p className="mt-1 text-muted">{t(`how${n}Body` as 'how1Body')}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-xl font-display text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{t('featuresTitle')}</h2>
          <div className="mt-10 grid gap-x-10 md:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-4 border-t border-line py-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-money/12 text-money">
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold">{title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Market */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <h2 className="max-w-xl font-display text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{t('shopSectionTitle')}</h2>
          <p className="mt-2 max-w-2xl text-muted">{t('shopSectionBody')}</p>
          <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {TOILETS.map((item) => {
              const gold = item.id === 'golden';
              return (
                <li
                  key={item.id}
                  className={`flex flex-col items-center rounded-[28px] border p-4 text-center ${gold ? 'border-gold/60' : 'panel'}`}
                  style={gold ? { background: 'linear-gradient(160deg, color-mix(in oklab, var(--gold) 24%, var(--surface)) 0%, var(--surface) 75%)' } : undefined}
                >
                  <Toilet variant={item.id} crown={false} className="h-28 w-28 md:h-36 md:w-36" />
                  <h3 className="mt-2 font-display font-bold leading-tight">{item.name[lang]}</h3>
                  <div className="mt-1 flex flex-wrap justify-center gap-1.5 text-xs font-bold">
                    <span className={`rounded-full px-2 py-0.5 ${gold ? 'bg-gold/20 text-gold' : 'bg-money/15 text-money'}`}>
                      {t('earnsX', { x: item.multiplier.toLocaleString(lang === 'sl' ? 'sl-SI' : 'en-US') })}
                    </span>
                    {item.level > 1 && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-muted">{t('levelN', { n: item.level })}</span>}
                  </div>
                  <div className="num mt-2 text-lg font-extrabold">{formatMoney(item.priceEur, 'EUR', lang === 'sl' ? 'sl-SI' : 'en-US', 0)}</div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">{t('walletNote')}</p>
        </section>

        {/* Achievements wall */}
        <section className="overflow-hidden border-y border-line bg-bg-2/60 py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t('awardsTitle')}</h2>
            <p className="mt-2 max-w-xl text-muted">{t('awardsBody')}</p>
          </div>
          <div className="mx-auto mt-8 flex max-w-6xl flex-wrap gap-2.5 px-5">
            {ACHIEVEMENTS.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-2 rounded-full border bg-surface py-2 pr-4 pl-2 text-sm font-semibold"
                style={{ borderColor: `${TIER_COLOR[a.tier]}66` }}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-2">{a.emoji}</span>
                {a.title[lang]}
              </span>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t('pricingTitle')}</h2>
          <div className="mt-10 max-w-2xl">
            <div className="panel flex flex-col rounded-[32px] p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <LogoMark size={44} />
                  <div>
                    <div className="font-display text-lg font-bold">LooLoot {t('free')}</div>
                    <div className="text-xs text-muted">{t('freeBody')}</div>
                  </div>
                </div>
                <div className="num text-2xl font-extrabold">{t('freePrice')}</div>
              </div>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {list(HOSTED ? 'freeItemsWeb' : 'freeItems').map((i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check size={16} className="shrink-0 text-money" /> {i}
                  </li>
                ))}
              </ul>
              <button onClick={openApp} className="btn-money mt-6 w-full rounded-full py-3 font-semibold">
                {hasProfile ? t('openApp') : t('getStarted')}
              </button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t('faqTitle')}</h2>
          <div className="mt-8 max-w-3xl divide-y divide-line border-y border-line">
            {[1, 2, 3].map((n) => (
              <details key={n} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                  {t(`faq${n}Q` as 'faq1Q')}
                  <span className="text-2xl text-muted transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-2xl leading-relaxed text-muted">{t(`faq${n}A` as 'faq1A')}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} />
      <footer className="mx-auto max-w-6xl px-5 pt-4">
        <p className="mb-4 text-center text-sm text-muted">{t('footer')}</p>
        <AppFooter />
      </footer>
    </div>
  );
}

const HERO_COINS = [
  { l: '6%', s: 34, d: 7.5, delay: -1, g: '€' },
  { l: '18%', s: 26, d: 9, delay: -5, g: '$' },
  { l: '30%', s: 40, d: 8.2, delay: -3, g: '£' },
  { l: '44%', s: 22, d: 10, delay: -7, g: '₣' },
  { l: '58%', s: 30, d: 7.8, delay: -2.4, g: '¥' },
  { l: '70%', s: 38, d: 8.8, delay: -6, g: 'KD' },
  { l: '82%', s: 24, d: 9.6, delay: -4, g: '€' },
  { l: '92%', s: 32, d: 8, delay: -0.5, g: '$' },
  { l: '12%', s: 20, d: 11, delay: -8, g: '₩' },
  { l: '64%', s: 18, d: 12, delay: -9.5, g: '€' },
];

/** The golden toilet on a glowing stage, coins falling, a live counter floating beside it. */
function HeroStage() {
  const { t, locale, lang, data } = useStore();
  const currency = data.profile?.currency ?? (lang === 'sl' ? 'EUR' : 'USD');
  const salary = demoSalary(currency);
  const [opened] = useState(() => Date.now());
  const now = useNow(true, 80);
  const coins = (((now - opened) / 1000) * ratePerSecond({ monthlySalary: salary, hoursPerDay: 8, daysPerWeek: 5 })) * 3;
  const gold = TOILETS[TOILETS.length - 1];
  return (
    <div className="relative mx-auto h-[25rem] w-full max-w-[34rem] md:h-[36rem]">
      <div className="coin-rain" aria-hidden="true">
        {HERO_COINS.map((c, i) => (
          <span
            key={i}
            style={{ left: c.l, width: c.s, height: c.s, fontSize: c.s * 0.42, animationDuration: `${c.d}s`, animationDelay: `${c.delay}s` }}
          >
            {c.g}
          </span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="stage-glow absolute top-[18%] left-1/2 h-[62%] w-[78%] -translate-x-1/2 rounded-full"
        style={{ background: 'radial-gradient(closest-side, color-mix(in oklab, var(--gold) 55%, transparent), transparent)' }}
      />
      <div aria-hidden="true" className="absolute bottom-[9%] left-1/2 h-10 w-[62%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-md" />
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        className="absolute inset-x-0 bottom-[8%] flex justify-center"
      >
        <div className="float-y">
          <Toilet variant="golden" crown className="w-[min(78vw,25rem)] drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)]" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9 }}
        className="panel absolute top-[4%] left-0 rounded-3xl px-4 py-3 backdrop-blur md:top-[10%]"
      >
        <div className="flex items-center gap-1.5 text-xs font-medium text-money">
          <span className="h-2 w-2 animate-pulse rounded-full bg-money" /> {t('heroLive')}
        </div>
        <div className="num mt-0.5 text-3xl font-extrabold tracking-tight text-ink">+{formatMoney(coins, currency, locale, 4)}</div>
        <div className="text-[11px] text-muted">{t('heroSample', { salary: formatMoney(salary, currency, locale, 0) })}</div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.1 }}
        className="panel absolute right-0 bottom-[2%] flex items-center gap-3 rounded-3xl px-4 py-3 md:bottom-[12%]"
      >
        <span className="num grid h-10 w-10 place-items-center rounded-2xl bg-gold/20 text-lg font-extrabold text-gold">×3</span>
        <span>
          <span className="block font-display text-sm font-bold">{gold.name[lang]}</span>
          <span className="block text-xs text-muted">{t('levelN', { n: gold.level })}</span>
        </span>
      </motion.div>
    </div>
  );
}

/** A believable demo salary in any currency: about 3,500 EUR, rounded nicely. */
function demoSalary(currency: string): number {
  return priceIn(currency, 3500);
}

const DEMO_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'KWD', 'BHD', 'OMR', 'JOD', 'KYD', 'SGD', 'AED', 'JPY'];

/** A real, running calculation: what the visitor has earned since opening the page, in any currency. */
function DemoMeter() {
  const { t, locale, data } = useStore();
  const [currency, setCurrency] = useState(data.profile?.currency ?? 'EUR');
  const rate = CURRENCY_RATE[currency] ?? 1;
  const [salary, setSalary] = useState(data.profile?.monthlySalary || demoSalary(currency));
  const [opened] = useState(() => Date.now());
  const now = useNow(true, 50);
  const pay = useMemo(() => ({ monthlySalary: salary, hoursPerDay: 8, daysPerWeek: 5 }), [salary]);
  const earned = ((now - opened) / 1000) * ratePerSecond(pay);
  const parts = moneyParts(earned, currency, locale, 2);
  const micro = earned.toFixed(4).slice(-2);
  const progress = ((now - opened) % 60_000) / 60_000;
  const min = priceIn(currency, 500);
  const max = priceIn(currency, 15000);
  const step = Math.max(1, priceIn(currency, 100) / 10);
  const pick = (c: string) => {
    setCurrency(c);
    setSalary(demoSalary(c));
  };

  return (
    <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
      <div className="min-w-0">
        <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{t('heroDemoTitle')}</h2>
        <p className="mt-2 max-w-md text-muted">{t('heroDemoNote')}</p>
        <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label={t('currency')}>
          {DEMO_CURRENCIES.map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={currency === c}
              onClick={() => pick(c)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
                currency === c ? 'bg-money text-money-ink' : 'border border-line bg-surface hover:bg-surface-2'
              }`}
            >
              <span>{CURRENCY_FLAGS[c]}</span> {c}
            </button>
          ))}
          <select
            aria-label={t('currency')}
            value={DEMO_CURRENCIES.includes(currency) ? '' : currency}
            onChange={(e) => e.target.value && pick(e.target.value)}
            className="max-w-[9rem] rounded-full border border-line bg-surface px-3 py-2 text-sm font-semibold"
          >
            <option value="">+ {CURRENCIES.length - DEMO_CURRENCIES.length}</option>
            {CURRENCIES.filter((c) => !DEMO_CURRENCIES.includes(c)).map((c) => (
              <option key={c} value={c}>
                {currencyLabel(c, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="panel relative mx-auto w-full max-w-sm rounded-[40px] p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">{currencyLabel(currency, locale)}</span>
          <span className="flex items-center gap-1.5 text-xs font-medium text-money">
            <span className="h-2 w-2 animate-pulse rounded-full bg-money" />
            {t('earningNow')}
          </span>
        </div>

        <div className="relative mx-auto mt-4 grid aspect-square w-56 place-items-center">
          <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="100" cy="100" r="88" fill="none" stroke="var(--surface-2)" strokeWidth="9" />
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="var(--money)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 88}
              strokeDashoffset={2 * Math.PI * 88 * (1 - progress)}
            />
          </svg>
          <div className="flex flex-col items-center">
            <Throne className="w-16 opacity-90" />
            <div className="mt-1 flex items-start font-extrabold tracking-[-0.04em]">
              {parts.prefix && <span className="num mt-1 mr-0.5 text-lg text-muted">{parts.prefix}</span>}
              <RollingNumber value={parts.number} className="text-5xl" />
              <span className="num mt-1 ml-0.5 text-sm text-muted">{micro}</span>
              {parts.suffix && <span className="num mt-1 ml-1 text-lg text-muted">{parts.suffix}</span>}
            </div>
          </div>
        </div>

        <label className="mt-5 block">
          <span className="flex items-baseline justify-between text-sm">
            <span className="text-muted">{t('heroDemoSalary')}</span>
            <span className="num font-bold">{formatMoney(salary, currency, locale, 0)}</span>
          </span>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={Math.min(max, Math.max(min, salary))}
            onChange={(e) => setSalary(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-surface-2 py-2.5">
            <div className="num font-bold text-money">{formatMoney(ratePerMinute(pay), currency, locale)}</div>
            <div className="text-xs text-muted">{t('perMinute')}</div>
          </div>
          <div className="rounded-2xl bg-surface-2 py-2.5">
            <div className="num font-bold">{formatMoney(ratePerMinute(pay) * 60, currency, locale)}</div>
            <div className="text-xs text-muted">{t('perHour')}</div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted">8 h × 5 d · {rate !== 1 ? `≈ ${formatMoney(salary / rate, 'EUR', locale, 0)}` : ''}</p>
      </div>
    </div>
  );
}

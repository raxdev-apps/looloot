import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { Throne, Wordmark } from '../components/Brand';
import { Field, inputClass } from '../components/ui';
import { CURRENCIES, currencyLabel, formatMoney } from '../lib/format';
import type { Key } from '../lib/i18n';
import { ratePerMinute, validatePay } from '../lib/salary';
import { useStore } from '../state/store';

export const AVATARS = ['🧻', '🚽', '👑', '💼', '🦆', '🐸', '🦉', '🐻', '🦊', '🐼', '🤓', '😎', '🧔', '👩‍💼', '🧑‍💻', '💩'];

function guessCurrency(): string {
  const region = (typeof navigator !== 'undefined' ? navigator.language : '').split('-')[1]?.toUpperCase();
  const map: Record<string, string> = { KW: 'KWD', BH: 'BHD', OM: 'OMR', JO: 'JOD', KY: 'KYD', SG: 'SGD', NZ: 'NZD', AE: 'AED', SA: 'SAR', QA: 'QAR', IL: 'ILS', HK: 'HKD', CN: 'CNY', KR: 'KRW', BA: 'BAM', MX: 'MXN', TR: 'TRY', ZA: 'ZAR', US: 'USD', GB: 'GBP', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RS: 'RSD', CA: 'CAD', AU: 'AUD', JP: 'JPY', IN: 'INR', BR: 'BRL' };
  return (region && map[region]) || 'EUR';
}

export function Onboarding() {
  const { t, actions, locale } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [salary, setSalary] = useState('');
  const [currency, setCurrency] = useState(guessCurrency);
  const [hours, setHours] = useState('8');
  const [days, setDays] = useState('5');
  const [touched, setTouched] = useState(false);

  const pay = { monthlySalary: Number(salary.replace(',', '.')), hoursPerDay: Number(hours.replace(',', '.')), daysPerWeek: Number(days) };
  const v = validatePay(pay);
  const err = (k: keyof typeof pay) => (touched && v.errors[k] ? t(v.errors[k] as Key) : undefined);

  const steps = [t('obName'), t('obPay'), t('obSchedule')];

  const next = () => {
    if (step === 1 && v.errors.monthlySalary) return setTouched(true);
    if (step === 2) {
      if (!v.ok) return setTouched(true);
      actions.completeOnboarding({
        name: name.trim(),
        jobTitle: '',
        avatar: '🧻',
        currency,
        ...pay,
      });
      return;
    }
    setTouched(false);
    setStep(step + 1);
  };

  return (
    <div className="tiles flex min-h-dvh flex-col px-5 safe-top safe-bottom">
      <header className="mx-auto flex w-full max-w-md items-center justify-between py-3">
        {step > 0 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="-ml-2 flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium text-muted hover:text-ink"
          >
            <ChevronLeft size={18} /> {t('back')}
          </button>
        ) : (
          <a href="#home" aria-label="LooLoot" className="rounded-2xl">
            <Wordmark size={36} />
          </a>
        )}
        <div className="flex gap-1.5" aria-label={`${step + 1} / 3`}>
          {steps.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i <= step ? 'w-6 bg-money' : 'w-3 bg-surface-2'}`} />
          ))}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col">
        {step === 0 && <Throne className="mx-auto mt-4 w-44" />}
        <AnimatePresence mode="wait">
          <motion.form
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            onSubmit={(e) => {
              e.preventDefault();
              next();
            }}
            className="mt-6 flex flex-1 flex-col"
          >
            {step === 0 && (
              <>
                <h1 className="font-display text-[2rem] leading-[1.05] font-extrabold tracking-[-0.03em]">{t('obWelcome')}</h1>
                <p className="mt-2 text-muted">{t('obWelcomeBody')}</p>
                <div className="mt-8">
                  <Field label={t('obName')}>
                    {(id) => (
                      <input
                        id={id}
                        className={inputClass}
                        value={name}
                        maxLength={40}
                        autoComplete="given-name"
                        placeholder={t('obNamePlaceholder')}
                        onChange={(e) => setName(e.target.value)}
                      />
                    )}
                  </Field>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h1 className="font-display text-[2rem] leading-[1.05] font-extrabold tracking-[-0.03em]">{t('obPay')}</h1>
                <p className="mt-2 text-muted">{t('obPayBody')}</p>
                <div className="mt-8 grid gap-3">
                  <Field label={t('monthlySalary')} error={err('monthlySalary')}>
                    {(id) => (
                      <input
                        id={id}
                        className={`${inputClass} num text-lg`}
                        inputMode="decimal"
                        autoFocus
                        placeholder="2500"
                        value={salary}
                        onChange={(e) => setSalary(e.target.value.replace(/[^\d.,]/g, ''))}
                      />
                    )}
                  </Field>
                  <Field label={t('currency')}>
                    {(id) => (
                      <select id={id} className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        {CURRENCIES.map((c) => (
                          <option key={c} value={c}>
                            {currencyLabel(c, locale)}
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h1 className="font-display text-[2rem] leading-[1.05] font-extrabold tracking-[-0.03em]">{t('obSchedule')}</h1>
                <p className="mt-2 text-muted">{t('obScheduleBody')}</p>
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <Field label={t('hoursPerDay')} error={err('hoursPerDay')}>
                    {(id) => (
                      <input
                        id={id}
                        className={`${inputClass} num text-lg`}
                        inputMode="decimal"
                        value={hours}
                        onChange={(e) => setHours(e.target.value.replace(/[^\d.,]/g, ''))}
                      />
                    )}
                  </Field>
                  <Field label={t('daysPerWeek')} error={err('daysPerWeek')}>
                    {(id) => (
                      <select id={id} className={`${inputClass} num text-lg`} value={days} onChange={(e) => setDays(e.target.value)}>
                        {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                    )}
                  </Field>
                </div>
                {v.ok && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="panel mt-6 flex items-center justify-between rounded-3xl px-5 py-4"
                  >
                    <span className="text-sm text-muted">{t('yourRate')}</span>
                    <span className="num text-xl font-bold text-money">
                      {formatMoney(ratePerMinute(pay), currency, locale)}
                      <span className="ml-1 font-sans text-sm font-medium text-muted">/ min</span>
                    </span>
                  </motion.div>
                )}
              </>
            )}

            <div className="mt-auto pt-8 pb-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="btn-money w-full rounded-full py-4 font-display text-lg font-bold"
              >
                {step === 2 ? t('finishSetup') : t('next')}
              </motion.button>
            </div>
          </motion.form>
        </AnimatePresence>
      </main>
    </div>
  );
}

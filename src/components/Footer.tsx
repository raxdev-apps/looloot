import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { APP_VERSION } from '../lib/version';
import { useStore } from '../state/store';
import { RaxdevBanner } from './Brand';
import { Sheet } from './ui';

/** RAXDEV banner plus the version line used at the bottom of every RAXDEV app. */
export function AppFooter() {
  const { t, lang, list } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <RaxdevBanner lang={lang} />
      <p className="px-2 pt-3 pb-6 text-center text-[12.5px] font-bold text-muted">
        LooLoot v{APP_VERSION} · © 2026 RAXDEV · {t('noTracking')} ·{' '}
        <button onClick={() => setOpen(true)} className="font-bold underline underline-offset-2 hover:text-ink">
          {t('whatsNew')}
        </button>
      </p>
      <Sheet open={open} onClose={() => setOpen(false)} label={t('whatsNew')}>
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-money/15 text-money">
          <Sparkles size={22} />
        </div>
        <h2 className="mt-3 font-display text-2xl font-extrabold">{t('whatsNew')}</h2>
        <p className="mt-0.5 text-sm text-muted">LooLoot v{APP_VERSION}</p>
        <ul className="mt-4 flex flex-col gap-2.5">
          {list('whatsNewItems').map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-relaxed">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-money" />
              {item}
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  );
}

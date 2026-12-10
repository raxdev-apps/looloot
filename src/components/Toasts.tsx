import { AnimatePresence, motion } from 'framer-motion';
import { achievementById } from '../lib/achievements';
import { LEVEL_TITLES, TOILETS } from '../lib/economy';
import { Toilet } from './Brand';
import { useStore } from '../state/store';

export function Toasts() {
  const { toasts, dismissToast, t, lang } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 px-4 safe-top" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => {
          const a = toast.achievementId ? achievementById(toast.achievementId) : undefined;
          return (
            <motion.button
              key={toast.id}
              layout
              onClick={() => dismissToast(toast.id)}
              initial={{ y: -40, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -30, opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="panel pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-[22px] px-4 py-3 text-left"
            >
              {toast.kind === 'level' && toast.level ? (
                <>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold/20 font-display text-xl font-extrabold text-gold">
                    {toast.level}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium text-gold">{t('levelUp')}</span>
                    <span className="block truncate font-display font-bold">{LEVEL_TITLES[lang][toast.level - 1]}</span>
                    {TOILETS.find((x) => x.level === toast.level && x.priceEur > 0 && toast.level! > 1) && (
                      <span className="block truncate text-xs text-muted">
                        {t('unlocksHere', { name: TOILETS.find((x) => x.level === toast.level && x.priceEur > 0)!.name[lang] })}
                      </span>
                    )}
                  </span>
                  {TOILETS.find((x) => x.level === toast.level && x.priceEur > 0 && toast.level! > 1) && (
                    <Toilet variant={TOILETS.find((x) => x.level === toast.level && x.priceEur > 0)!.id} crown={false} className="h-11 w-11 shrink-0" />
                  )}
                </>
              ) : a ? (
                <>
                  <motion.span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl"
                    initial={{ rotate: -20, scale: 0.6 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.1 }}
                  >
                    {a.emoji}
                  </motion.span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-money">{t('achievementUnlocked')}</span>
                    <span className="block truncate font-display font-bold">{a.title[lang]}</span>
                  </span>
                </>
              ) : (
                <span className="text-sm font-medium">{toast.text}</span>
              )}
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

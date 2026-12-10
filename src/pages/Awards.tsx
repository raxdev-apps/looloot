import { motion } from 'framer-motion';
import { Download, Lock, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Sheet } from '../components/ui';
import { ACHIEVEMENTS, type Achievement, type Tier } from '../lib/achievements';
import { canShareFiles, renderCertificate, shareBlob } from '../lib/certificate';
import { saveFile, useCanSave } from '../lib/save';
import { formatMoney } from '../lib/format';
import { HOSTED } from '../lib/env';
import { useStore } from '../state/store';

export const TIER_COLOR: Record<Tier, string> = {
  bronze: '#C9824A',
  silver: '#A9B8C2',
  gold: '#F2C14E',
  legend: '#3BE08F',
};

export function Awards({ dark }: { dark: boolean }) {
  const { data, t, lang, achievementContext } = useStore();
  const [open, setOpen] = useState<Achievement | null>(null);
  const count = Object.keys(data.unlocked).length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('awardsHeading')}</h1>
        <p className="mt-1 text-sm text-muted">{t('unlockedOf', { a: count, b: ACHIEVEMENTS.length })}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-money to-gold"
            initial={{ width: 0 }}
            animate={{ width: `${(count / ACHIEVEMENTS.length) * 100}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {ACHIEVEMENTS.map((a) => {
          const unlocked = !!data.unlocked[a.id];
          const progress = unlocked ? 1 : a.progress(achievementContext);
          return (
            <li key={a.id}>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setOpen(a)}
                className={`flex aspect-[4/5] w-full flex-col items-center justify-between rounded-3xl p-3 text-center transition ${
                  unlocked ? 'panel' : 'border border-dashed border-line bg-transparent'
                }`}
              >
                <span
                  className="relative mt-1 grid h-14 w-14 place-items-center rounded-full text-3xl"
                  style={{
                    background: unlocked ? `radial-gradient(circle at 35% 30%, ${TIER_COLOR[a.tier]}55, transparent 70%)` : 'var(--surface-2)',
                    boxShadow: unlocked ? `inset 0 0 0 2px ${TIER_COLOR[a.tier]}` : undefined,
                  }}
                >
                  <span className={unlocked ? '' : 'opacity-30 grayscale'}>{a.emoji}</span>
                  {!unlocked && <Lock size={14} className="absolute -right-0.5 -bottom-0.5 rounded-full bg-surface p-0.5 text-muted" />}
                </span>
                <span className={`line-clamp-2 text-[12.5px] leading-tight font-semibold ${unlocked ? '' : 'text-muted'}`}>{a.title[lang]}</span>
                <span className="h-1 w-full overflow-hidden rounded-full bg-surface-2">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${progress * 100}%`, background: unlocked ? TIER_COLOR[a.tier] : 'var(--muted)' }}
                  />
                </span>
              </motion.button>
            </li>
          );
        })}
      </ul>

      <AwardSheet achievement={open} onClose={() => setOpen(null)} dark={dark} />
    </div>
  );
}

function AwardSheet({ achievement, onClose, dark }: { achievement: Achievement | null; onClose: () => void; dark: boolean }) {
  const { data, t, lang, locale, achievementContext, pushToast } = useStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const unlockedAt = achievement ? data.unlocked[achievement.id] : undefined;
  const shareable = !HOSTED && canShareFiles();
  const canSave = useCanSave();

  const build = async (a: Achievement) => {
    const p = data.profile!;
    return renderCertificate({
      heading: t('certTitle'),
      presented: t('certPresented'),
      earnedLine: t('certEarned'),
      name: p.name || t('colleague'),
      jobTitle: p.jobTitle,
      title: a.title[lang],
      description: a.description[lang],
      emoji: a.emoji,
      dateLabel: new Date(unlockedAt ?? Date.now()).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
      footerLabel: t('certFooter'),
      footerValue: formatMoney(achievementContext.totalEarned, p.currency, locale),
      tierLabel: t(`tier_${a.tier}`),
      tierColor: TIER_COLOR[a.tier],
      dark,
    });
  };

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    setPreview(null);
    if (achievement && unlockedAt) {
      build(achievement)
        .then((blob) => {
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          setPreview(url);
        })
        .catch(() => setPreview(null));
    }
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [achievement, unlockedAt, lang, dark]); // eslint-disable-line react-hooks/exhaustive-deps

  const filename = achievement ? `looloot-${achievement.id}.png` : 'looloot.png';

  const onDownload = async () => {
    if (!achievement) return;
    setBusy(true);
    try {
      const outcome = await saveFile(await build(achievement), filename);
      if (outcome === 'saved') pushToast({ kind: 'info', text: t('certSaved') });
      if (outcome === 'unavailable') pushToast({ kind: 'info', text: t('certSaveHint') });
    } finally {
      setBusy(false);
    }
  };

  const onShare = async () => {
    if (!achievement) return;
    setBusy(true);
    try {
      const outcome = await shareBlob(await build(achievement), filename, `${achievement.emoji} ${achievement.title[lang]} — LooLoot`);
      if (outcome === 'shared') pushToast({ kind: 'info', text: t('certShared') });
    } catch {
      if ((await saveFile(await build(achievement), filename)) === 'saved') pushToast({ kind: 'info', text: t('certSaved') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={!!achievement} onClose={onClose} label={achievement?.title[lang] ?? ''}>
      {achievement && (
        <div className="flex flex-col items-center text-center">
          <span
            className="text-xs font-semibold"
            style={{ color: TIER_COLOR[achievement.tier] }}
          >
            {t(`tier_${achievement.tier}`)}
          </span>
          <motion.span
            initial={{ scale: 0.6, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            className={`mt-2 text-6xl ${unlockedAt ? '' : 'opacity-40 grayscale'}`}
          >
            {achievement.emoji}
          </motion.span>
          <h2 className="mt-3 font-display text-2xl font-extrabold">{achievement.title[lang]}</h2>
          <p className="mt-1 text-muted">{achievement.description[lang]}</p>
          <p className="mt-2 text-sm font-medium">
            {unlockedAt
              ? t('unlockedOn', { date: new Date(unlockedAt).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) })
              : `${t('locked')} · ${Math.floor(achievement.progress(achievementContext) * 100)}%`}
          </p>

          {unlockedAt && (
            <>
              <div className="mt-5 aspect-[1600/1130] w-full overflow-hidden rounded-2xl border border-line bg-surface-2">
                {preview && <img src={preview} alt={t('certTitle')} className="h-full w-full object-cover" style={{ WebkitTouchCallout: 'default' }} />}
              </div>
              {!canSave ? (
                <p className="mt-3 text-sm text-muted">{t('certSaveHint')}</p>
              ) : (
              <div className="mt-4 flex w-full gap-3">
                <button
                  disabled={busy}
                  onClick={onDownload}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-surface-2 py-3 font-semibold disabled:opacity-50"
                >
                  <Download size={18} /> {t('downloadCert')}
                </button>
                {shareable && (
                  <button
                    disabled={busy}
                    onClick={onShare}
                    className="btn-money flex flex-1 items-center justify-center gap-2 rounded-full py-3 font-semibold disabled:opacity-50"
                  >
                    <Share2 size={18} /> {t('shareCert')}
                  </button>
                )}
              </div>
              )}
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}

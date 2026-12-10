import { Check, Copy, Gift, Link2, Mail, MessageSquare, Share2 } from 'lucide-react';
import { useState } from 'react';
import { INVITE_BONUS_EUR, SHARE_BONUS_EUR, inviteLink, priceIn } from '../lib/economy';
import { HOSTED, shareBase } from '../lib/env';
import { formatMoney } from '../lib/format';
import { useStore } from '../state/store';
import { Sheet } from './ui';

interface Channel {
  id: string;
  label: string;
  color: string;
  glyph: string;
  href: string;
}

const enc = encodeURIComponent;

/** Share sheet with as many channels as the web allows. Both sender and friend get a wallet bonus. */
export function InviteSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, t, locale, actions, pushToast } = useStore();
  const [copied, setCopied] = useState<'link' | 'msg' | null>(null);
  const profile = data.profile;
  const currency = profile?.currency ?? 'EUR';
  const friendBonus = formatMoney(priceIn(currency, INVITE_BONUS_EUR), currency, locale, 0);
  const myBonus = formatMoney(priceIn(currency, SHARE_BONUS_EUR), currency, locale, 0);
  const base = shareBase();
  const url = profile ? inviteLink(base, profile.name || 'friend') : base.replace(/#.*$/, '');
  const msg = profile ? t('inviteMessage', { amount: friendBonus }) : t('inviteMessagePlain');
  const subject = t('inviteSubject');
  const full = `${msg} ${url}`;
  const alreadyRewarded = data.bonuses.some((b) => b.reason === 'share');

  const reward = () => {
    const amount = actions.rewardShare();
    if (amount > 0) pushToast({ kind: 'info', text: t('shareReward', { amount: formatMoney(amount, currency, locale, 0) }) });
  };

  const copy = async (what: 'link' | 'msg') => {
    try {
      await navigator.clipboard.writeText(what === 'link' ? url : full);
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
      reward();
    } catch {
      pushToast({ kind: 'info', text: t('copyFailed') });
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: 'LooLoot', text: msg, url });
      reward();
    } catch {
      /* cancelled */
    }
  };

  const channels: Channel[] = [
    { id: 'whatsapp', label: 'WhatsApp', color: '#25D366', glyph: 'W', href: `https://wa.me/?text=${enc(full)}` },
    { id: 'viber', label: 'Viber', color: '#7360F2', glyph: 'V', href: `viber://forward?text=${enc(full)}` },
    { id: 'telegram', label: 'Telegram', color: '#229ED9', glyph: 'T', href: `https://t.me/share/url?url=${enc(url)}&text=${enc(msg)}` },
    { id: 'messenger', label: 'Messenger', color: '#0A7CFF', glyph: 'M', href: `fb-messenger://share/?link=${enc(url)}` },
    { id: 'facebook', label: 'Facebook', color: '#1877F2', glyph: 'f', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { id: 'x', label: 'X', color: '#111111', glyph: 'X', href: `https://twitter.com/intent/tweet?text=${enc(msg)}&url=${enc(url)}` },
    { id: 'threads', label: 'Threads', color: '#000000', glyph: '@', href: `https://www.threads.net/intent/post?text=${enc(full)}` },
    { id: 'linkedin', label: 'LinkedIn', color: '#0A66C2', glyph: 'in', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { id: 'reddit', label: 'Reddit', color: '#FF4500', glyph: 'r', href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(subject)}` },
  ];

  const canNative = !HOSTED && typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <Sheet open={open} onClose={onClose} label={t('inviteTitle')}>
      <div className="flex flex-col gap-4">
        <div>
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-money/15 text-money">
            <Gift size={26} />
          </div>
          <h2 className="mt-3 font-display text-2xl font-extrabold">{t('inviteTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('inviteLead')}</p>
        </div>

        {profile && (
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-money/12 p-3">
              <div className="text-xs text-muted">{t('inviteFriendGets')}</div>
              <div className="num text-2xl font-extrabold text-money">{friendBonus}</div>
              <div className="text-xs text-muted">{t('inviteOnStart')}</div>
            </div>
            <div className={`rounded-2xl p-3 ${alreadyRewarded ? 'bg-surface-2' : 'bg-gold/15'}`}>
              <div className="text-xs text-muted">{t('inviteYouGet')}</div>
              <div className={`num flex items-center gap-1.5 text-2xl font-extrabold ${alreadyRewarded ? 'text-muted' : 'text-gold'}`}>
                {myBonus} {alreadyRewarded && <Check size={20} />}
              </div>
              <div className="text-xs text-muted">{t('inviteOnce')}</div>
            </div>
          </div>
        )}

        <div>
          <div className="mb-1.5 text-sm font-medium text-muted">{t('inviteLink')}</div>
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-2 p-1.5 pl-3">
            <span className="min-w-0 flex-1 truncate font-mono text-xs">{url}</span>
            <button onClick={() => void copy('link')} className="btn-money flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold">
              {copied === 'link' ? <Check size={16} /> : <Link2 size={16} />} {copied === 'link' ? t('copied') : t('copyLink')}
            </button>
          </div>
        </div>

        <ul className="grid grid-cols-4 gap-2">
          {canNative && (
            <li>
              <button onClick={() => void nativeShare()} className="flex w-full flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-surface-2">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-money text-money-ink">
                  <Share2 size={22} />
                </span>
                <span className="text-xs font-medium">{t('shareMore')}</span>
              </button>
            </li>
          )}
          {channels.map((c) => (
            <li key={c.id}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={reward}
                className="flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-surface-2"
              >
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl text-lg font-extrabold text-white"
                  style={{ background: c.color, fontFamily: 'system-ui, sans-serif' }}
                  aria-hidden="true"
                >
                  {c.glyph}
                </span>
                <span className="text-xs font-medium">{c.label}</span>
              </a>
            </li>
          ))}
          <li>
            <a
              href={`mailto:?subject=${enc(subject)}&body=${enc(`${msg}\n\n${url}`)}`}
              onClick={reward}
              className="flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-surface-2"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-surface-2 text-ink ring-1 ring-line">
                <Mail size={22} />
              </span>
              <span className="text-xs font-medium">{t('emailLabel')}</span>
            </a>
          </li>
          <li>
            <a href={`sms:?&body=${enc(full)}`} onClick={reward} className="flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-surface-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-surface-2 text-ink ring-1 ring-line">
                <MessageSquare size={22} />
              </span>
              <span className="text-xs font-medium">SMS</span>
            </a>
          </li>
          <li>
            <button onClick={() => void copy('msg')} className="flex w-full flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-surface-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-surface-2 text-ink ring-1 ring-line">
                {copied === 'msg' ? <Check size={22} /> : <Copy size={22} />}
              </span>
              <span className="text-center text-xs leading-tight font-medium">{copied === 'msg' ? t('copied') : t('copyMessage')}</span>
            </button>
          </li>
        </ul>

        <p className="text-xs text-muted">{t('instagramNote')}</p>
        {profile && <p className="text-xs text-muted">{t('inviteNote')}</p>}
      </div>
    </Sheet>
  );
}

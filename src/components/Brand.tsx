import { useId } from 'react';
import { useRx } from '../lib/rx';

/** LooLoot app icon in the RAXDEV family style: solid rounded tile with a white line glyph. */
export const BRAND_GREEN = '#0F8A55';

export function LogoMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="LooLoot">
      <rect width="64" height="64" rx="16" fill={BRAND_GREEN} />
      <g
        transform="translate(12.8 12.8) scale(1.6)"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="14" y="3" width="6.5" height="8" rx="1.5" />
        <path d="M3 11h18" />
        <path d="M4 11c0 3.9 3.1 7 7 7h2c3 0 5.5-2.3 5.9-5.2" />
        <path d="M10 18l-.8 3h6.3l-.8-3" />
        <circle cx="7" cy="5.5" r="2.5" />
      </g>
    </svg>
  );
}

/** Logo lockup shared by all RAXDEV apps: icon, app name, and "by RAXDEV" underneath. */
export function Wordmark({ size = 40, sub = true }: { size?: number; sub?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark size={size} />
      <span className="flex flex-col leading-none" style={{ fontFamily: "'Plus Jakarta Sans', var(--font-sans)" }}>
        <span className="font-extrabold tracking-[-0.02em] text-ink" style={{ fontSize: size * 0.56 }}>
          LooLoot
        </span>
        {sub && (
          <span className="mt-1 font-bold text-muted" style={{ fontSize: Math.max(11, size * 0.3) }}>
            by RAXDEV
          </span>
        )}
      </span>
    </span>
  );
}

export const RAXDEV_URL = 'https://raxdev-apps.github.io/';

/** Silver RX monogram, identical to the one used in other RAXDEV apps. */
export function RxLogo({ width = 64 }: { width?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 46 32" width={width} height={(width * 32) / 46} aria-hidden="true" className="shrink-0" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.55))' }}>
      <defs>
        <linearGradient id={`rxs${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FAFAFB" />
          <stop offset=".45" stopColor="#C9CDD2" />
          <stop offset=".55" stopColor="#A9AEB4" />
          <stop offset="1" stopColor="#E6E7E9" />
        </linearGradient>
      </defs>
      <g fill={`url(#rxs${id})`} stroke="#5B6068" strokeWidth=".35">
        <path d="M2 2h12.2c5.3 0 8.6 2.9 8.6 7.4 0 3.6-2.1 6.1-5.5 7l-2.6-3.9c1.6-.5 2.5-1.6 2.5-3.1 0-2-1.4-3.1-3.6-3.1H7.6V30H2z" />
        <path d="M19.6 2h6.4l17.6 28h-6.4z" />
        <path d="M37.6 2H44L30.3 23.8l-3.2-5.1z" />
        <path d="M12.6 17.2h6.2L26 30h-6.4z" opacity=".92" />
      </g>
    </svg>
  );
}

/** "Made at RAXDEV" banner shared by all RAXDEV apps. Brand colours, independent of the app theme. */
export function RaxdevBanner({ lang }: { lang: 'en' | 'sl' }) {
  const en = lang === 'en';
  return (
    <aside
      aria-label="RAXDEV"
      className="flex flex-wrap items-center gap-3.5 rounded-[22px] px-[18px] py-4 text-[#F7F3EE] shadow-[0_10px_30px_rgba(20,17,15,.25)]"
      style={{
        background: 'radial-gradient(120% 160% at 50% -20%, #3A3F48 0%, #15181E 60%)',
        border: '1px solid #3A302A',
        fontFamily: "Inter, 'Instrument Sans', system-ui, sans-serif",
      }}
    >
      <RxLogo width={64} />
      <div className="min-w-[190px] flex-1">
        <small className="block text-[11px] font-extrabold tracking-[.12em] text-[#B8ACA2]">{en ? 'MADE AT' : 'USTVARJENO PRI'}</small>
        <b
          className="my-px block text-lg font-extrabold"
          style={{
            fontFamily: "'Space Grotesk', Inter, system-ui, sans-serif",
            letterSpacing: '.08em',
            background: 'linear-gradient(180deg,#FAFAFB,#C9CDD2 45%,#A9AEB4 55%,#E6E7E9)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          RAXDEV
        </b>
        <span className="text-[12.5px] text-[#B8ACA2]">
          {en ? 'Ideas that come alive on screen. · All projects, games and websites' : 'Ideje, ki zaživijo na zaslonu. · Vsi projekti, igre in spletne strani'}
        </span>
      </div>
      <a
        href={RAXDEV_URL}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-black whitespace-nowrap text-[#04160D] no-underline hover:brightness-105"
        style={{ background: '#3BE08F' }}
      >
        {en ? 'Visit RAXDEV →' : 'Obišči RAXDEV →'}
      </a>
    </aside>
  );
}

export type ToiletVariant = 'classic' | 'turbo' | 'marble' | 'golden';

/**
 * Original toilet illustrations, one per market item.
 * `crown` adds the floating crown and coins used on the meter and landing page.
 */
export function Toilet({
  variant = 'classic',
  className = '',
  crown = true,
  mine = false,
}: {
  variant?: ToiletVariant | string;
  className?: string;
  crown?: boolean;
  /** igralčeva školjka: pokaže opremo iz trgovine RAXDEV */
  mine?: boolean;
}) {
  const rx = useRx();
  const neon = mine && rx.on('neon_obroba');
  const crownFill = mine && rx.on('diamantna_krona') ? '#7dd3fc' : 'var(--gold)';
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}${uid}`;
  const v = (['classic', 'turbo', 'marble', 'golden'].includes(variant) ? variant : 'classic') as ToiletVariant;
  const P = {
    classic: { body: 'var(--surface-2)', lid: 'var(--surface)', seat: 'var(--money)', handle: 'var(--money)', stroke: 'var(--line)', curve: 'var(--line)' },
    turbo: { body: `url(#${id('tb')})`, lid: '#3A4552', seat: '#38BDF8', handle: '#38BDF8', stroke: 'rgba(255,255,255,0.14)', curve: 'rgba(255,255,255,0.12)' },
    marble: { body: '#F4F2ED', lid: '#FBFAF7', seat: '#16181D', handle: '#D4A537', stroke: 'rgba(20,20,20,0.16)', curve: 'rgba(20,20,20,0.12)' },
    golden: { body: `url(#${id('gd')})`, lid: `url(#${id('gl')})`, seat: `url(#${id('gs')})`, handle: '#FFF4C2', stroke: 'rgba(120,80,0,0.45)', curve: 'rgba(120,80,0,0.35)' },
  }[v];
  const bowl = 'M38 116h118v8c0 18-18 30-38 32l3 18H79l4-18c-26-4-45-16-45-32z';
  return (
    <svg viewBox="0 0 200 190" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id('tb')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B4653" />
          <stop offset="1" stopColor="#1E252D" />
        </linearGradient>
        <linearGradient id={id('gd')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE88F" />
          <stop offset="0.45" stopColor="#F0C24B" />
          <stop offset="1" stopColor="#A8700E" />
        </linearGradient>
        <linearGradient id={id('gl')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="1" stopColor="#E9B83E" />
        </linearGradient>
        <linearGradient id={id('gs')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B8800F" />
          <stop offset="0.5" stopColor="#FFD970" />
          <stop offset="1" stopColor="#B8800F" />
        </linearGradient>
        <clipPath id={id('cp')}>
          <rect x="112" y="40" width="50" height="74" rx="12" />
          <path d={bowl} />
        </clipPath>
        <radialGradient id={id('glow')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD970" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFD970" stopOpacity="0" />
        </radialGradient>
      </defs>
      {v === 'golden' && <circle cx="100" cy="105" r="95" fill={`url(#${id('glow')})`} />}
      <ellipse cx="100" cy="178" rx="62" ry="7" fill="var(--ink)" opacity="0.1" />
      {v === 'turbo' && (
        <g stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" opacity="0.7">
          <path d="M6 126h22M14 138h16M2 150h22" />
        </g>
      )}
      {/* tank */}
      <rect x="112" y="40" width="50" height="74" rx="12" fill={P.body} stroke={P.stroke} strokeWidth="2" />
      <rect x="112" y="40" width="50" height="14" rx="7" fill={P.lid} stroke={P.stroke} strokeWidth="2" />
      <rect x="120" y="60" width="16" height="6" rx="3" fill={P.handle} />
      {/* bowl */}
      <path d={bowl} fill={P.body} stroke={P.stroke} strokeWidth="2" />
      <path d="M52 128c10 10 30 15 50 15" fill="none" stroke={P.curve} strokeWidth="3" strokeLinecap="round" />
      {v === 'marble' && (
        <g clipPath={`url(#${id('cp')})`} fill="none" stroke="#9AA0A6" strokeWidth="1.2" opacity="0.55">
          <path d="M112 58c12 6 18 20 34 22s14 18 18 24" />
          <path d="M126 40c-2 14 10 22 8 40" />
          <path d="M40 124c16 4 26-2 40 6s30 2 44 12" />
          <path d="M70 118c6 10 2 22 14 32" />
        </g>
      )}
      {v === 'golden' && (
        <g fill="#fff" opacity="0.55">
          <rect x="118" y="58" width="5" height="44" rx="2.5" />
          <path d="M50 124c4 8 12 13 22 16" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      )}
      {/* seat */}
      <rect x="32" y="108" width="128" height="10" rx="5" fill={P.seat} />
      <rect x="32" y="108" width="128" height="4" rx="2" fill="#fff" opacity="0.25" />
      {neon && (
        <g fill="none" stroke="#22d3ee">
          <rect x="30" y="106" width="132" height="14" rx="7" strokeWidth="8" opacity="0.35" />
          <rect x="30" y="106" width="132" height="14" rx="7" strokeWidth="3" />
        </g>
      )}
      {v === 'turbo' && <rect x="40" y="119" width="112" height="2.5" rx="1.25" fill="#38BDF8" opacity="0.9" />}
      {crown && (
        <g transform="translate(118 8)">
          <path d="M2 26 L6 6 L15 16 L19 2 L23 16 L32 6 L36 26 Z" fill={crownFill} />
          <rect x="2" y="24" width="34" height="6" rx="2" fill={crownFill} />
          <circle cx="19" cy="2" r="2.5" fill={crownFill} />
        </g>
      )}
      {crown && (
        <g>
          <circle cx="30" cy="70" r="11" fill="var(--gold)" />
          <circle cx="30" cy="70" r="7" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
          <circle cx="62" cy="46" r="7" fill="var(--money)" opacity="0.9" />
          <circle cx="76" cy="82" r="5" fill="var(--gold)" opacity="0.8" />
        </g>
      )}
      {v === 'golden' && (
        <g fill="#FFF4C2">
          <path d="M172 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
          <path d="M24 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M96 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </g>
      )}
    </svg>
  );
}

/** Classic toilet with crown; kept for existing call sites. */
export function Throne({ className = '' }: { className?: string; glowing?: boolean }) {
  return <Toilet className={className} />;
}

/** Paper roll whose sheet becomes a dotted line, for empty states. */
export function EmptyRoll({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
      <path
        d="M58 96 H120"
        stroke="var(--surface-2)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path d="M78 90v12M98 90v12" stroke="var(--line)" strokeWidth="2" />
      <path d="M128 96 L150 96 L166 74 L178 82 L200 40" fill="none" stroke="var(--money)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 10" />
      <circle cx="56" cy="62" r="36" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="2" />
      <circle cx="56" cy="62" r="13" fill="var(--bg)" stroke="var(--line)" strokeWidth="2" />
    </svg>
  );
}

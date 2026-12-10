import { motion } from 'framer-motion';
import { useMemo, useState, type KeyboardEvent } from 'react';
import { formatMoney, formatMoneyCompact } from '../lib/format';
import type { Bucket, ChartRange } from '../lib/stats';
import { formatDurationShort } from '../lib/timer';

const W = 340;
const H = 168;
const PAD_L = 4;
const PAD_R = 40;
const PAD_T = 10;
const PAD_B = 22;

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(v));
  const f = v / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}

export function EarningsChart({
  data,
  range,
  currency,
  locale,
  sessionsLabel,
}: {
  sessionsLabel: string;
  data: Bucket[];
  range: ChartRange;
  currency: string;
  locale: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const max = useMemo(() => niceMax(Math.max(...data.map((b) => b.earned))), [data]);
  const sel = picked ?? data.length - 1;
  const current = data[sel];

  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const slot = plotW / data.length;
  const barW = Math.max(3, slot * (range === 'month' ? 0.62 : 0.56));

  const label = (b: Bucket, i: number): string | null => {
    const d = new Date(b.start);
    if (range === 'week') return d.toLocaleDateString(locale, { weekday: 'narrow' });
    if (range === 'year') return d.toLocaleDateString(locale, { month: 'narrow' });
    return i % 5 === 4 || i === data.length - 1 ? String(d.getDate()) : null;
  };

  const headerDate =
    range === 'year'
      ? new Date(current.start).toLocaleDateString(locale, { month: 'long', year: 'numeric' })
      : new Date(current.start).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setPicked(Math.max(0, sel - 1));
    if (e.key === 'ArrowRight') setPicked(Math.min(data.length - 1, sel + 1));
  };

  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-3" aria-live="polite">
        <div>
          <div className="text-xs text-muted">{headerDate}</div>
          <div className="num text-2xl font-bold">{formatMoney(current.earned, currency, locale)}</div>
        </div>
        <div className="text-right text-xs text-muted">
          <div>
            {sessionsLabel}: <span className="num font-semibold text-ink">{current.count}</span>
          </div>
          <div className="num">{formatDurationShort(current.durationMs)}</div>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-pan-y select-none"
        role="group"
        tabIndex={0}
        onKeyDown={onKey}
        aria-label="Earnings chart. Use left and right arrow keys to inspect bars."
        onPointerLeave={() => setPicked(null)}
      >
        {[0, 0.5, 1].map((f) => {
          const y = PAD_T + plotH * (1 - f);
          return (
            <g key={f}>
              <line x1={PAD_L} x2={W - PAD_R + 4} y1={y} y2={y} stroke="var(--line)" strokeDasharray={f === 0 ? undefined : '3 4'} />
              {f > 0 && (
                <text x={W - PAD_R + 8} y={y + 3.5} fontSize="9.5" fill="var(--muted)">
                  {formatMoneyCompact(max * f, currency, locale)}
                </text>
              )}
            </g>
          );
        })}
        {data.map((b, i) => {
          const h = (b.earned / max) * plotH;
          const x = PAD_L + i * slot + (slot - barW) / 2;
          const active = i === sel;
          const lab = label(b, i);
          return (
            <g key={b.start}>
              <rect
                x={PAD_L + i * slot}
                y={PAD_T}
                width={slot}
                height={plotH + PAD_B}
                fill="transparent"
                onPointerEnter={() => setPicked(i)}
                onPointerDown={() => setPicked(i)}
              />
              {b.earned === 0 ? (
                <rect x={x} y={PAD_T + plotH - 2} width={barW} height={2} rx={1} fill="var(--line)" pointerEvents="none" />
              ) : (
                <motion.rect
                  x={x}
                  width={barW}
                  rx={Math.min(5, barW / 2)}
                  fill={active ? 'var(--money)' : 'color-mix(in oklab, var(--money) 38%, transparent)'}
                  initial={{ height: 0, y: PAD_T + plotH }}
                  animate={{ height: Math.max(2, h), y: PAD_T + plotH - Math.max(2, h) }}
                  transition={{ type: 'spring', stiffness: 200, damping: 26, delay: i * 0.012 }}
                  pointerEvents="none"
                />
              )}
              {lab && (
                <text
                  x={PAD_L + i * slot + slot / 2}
                  y={H - 6}
                  fontSize="9.5"
                  textAnchor="middle"
                  fill={active ? 'var(--ink)' : 'var(--muted)'}
                  fontWeight={active ? 700 : 400}
                  pointerEvents="none"
                >
                  {lab}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Session timer built on wall-clock timestamps instead of ticking counters.
 * Elapsed time is always derived from Date.now(), so it stays correct when the
 * tab is in the background, the phone sleeps, or the page is reloaded.
 */

export interface Segment {
  start: number;
  end: number | null;
}

export interface ActiveSession {
  id: string;
  segments: Segment[];
  /** Rate is locked when the session starts so later salary edits don't rewrite it. */
  ratePerSecond: number;
  currency: string;
  /** Wallet multiplier from the equipped toilet, locked at start. */
  multiplier?: number;
  /** Equipped toilet id at start. */
  toilet?: string;
}

export interface FinishedSession {
  id: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  earned: number;
  currency: string;
  pauses: number;
  /** Wallet coins: real earnings × toilet multiplier. Missing on sessions from before the market. */
  coins?: number;
  toilet?: string;
}

export function createSession(
  now: number,
  id: string,
  ratePerSecond: number,
  currency: string,
  multiplier = 1,
  toilet = 'classic',
): ActiveSession {
  return { id, segments: [{ start: now, end: null }], ratePerSecond, currency, multiplier, toilet };
}

export function isRunning(s: ActiveSession): boolean {
  const last = s.segments[s.segments.length - 1];
  return !!last && last.end === null;
}

export function pauseSession(s: ActiveSession, now: number): ActiveSession {
  if (!isRunning(s)) return s;
  const segments = s.segments.slice();
  const last = segments[segments.length - 1];
  segments[segments.length - 1] = { ...last, end: Math.max(last.start, now) };
  return { ...s, segments };
}

export function resumeSession(s: ActiveSession, now: number): ActiveSession {
  if (isRunning(s)) return s;
  const lastEnd = s.segments[s.segments.length - 1]?.end ?? now;
  return { ...s, segments: [...s.segments, { start: Math.max(now, lastEnd), end: null }] };
}

/** Total running time. Clock skew backwards never produces negative time. */
export function elapsedMs(s: ActiveSession, now: number): number {
  let total = 0;
  for (const seg of s.segments) {
    const end = seg.end ?? now;
    total += Math.max(0, end - seg.start);
  }
  return total;
}

export function earnedSoFar(s: ActiveSession, now: number): number {
  return (elapsedMs(s, now) / 1000) * s.ratePerSecond;
}

/** Wallet coins so far: real earnings × the toilet multiplier. */
export function coinsSoFar(s: ActiveSession, now: number): number {
  return earnedSoFar(s, now) * (s.multiplier ?? 1);
}

export function finishSession(s: ActiveSession, now: number): FinishedSession {
  const closed = pauseSession(s, now);
  const durationMs = elapsedMs(closed, now);
  const startedAt = closed.segments[0]?.start ?? now;
  const endedAt = closed.segments[closed.segments.length - 1]?.end ?? now;
  const earned = (durationMs / 1000) * s.ratePerSecond;
  return {
    id: s.id,
    startedAt,
    endedAt,
    durationMs,
    earned,
    currency: s.currency,
    pauses: Math.max(0, closed.segments.length - 1),
    coins: earned * (s.multiplier ?? 1),
    toilet: s.toilet ?? 'classic',
  };
}

/** Sessions shorter than this are discarded as accidental taps. */
export const MIN_SESSION_MS = 5_000;

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Compact human duration like "1h 05m" or "4m 12s". */
export function formatDurationShort(ms: number): string {
  const totalSeconds = Math.round(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

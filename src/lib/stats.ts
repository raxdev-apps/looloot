import type { FinishedSession } from './timer';

/** All calendar maths uses the device's local time zone. Weeks start on Monday. */

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function startOfWeek(ts: number): number {
  const d = new Date(startOfDay(ts));
  const offset = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - offset);
  return d.getTime();
}

export function startOfMonth(ts: number): number {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function startOfYear(ts: number): number {
  return new Date(new Date(ts).getFullYear(), 0, 1).getTime();
}

export function addDays(ts: number, days: number): number {
  const d = new Date(ts);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface Summary {
  earned: number;
  durationMs: number;
  count: number;
}

const empty = (): Summary => ({ earned: 0, durationMs: 0, count: 0 });

export function summarize(sessions: FinishedSession[], from = -Infinity, to = Infinity): Summary {
  const out = empty();
  for (const s of sessions) {
    if (s.startedAt >= from && s.startedAt < to) {
      out.earned += s.earned;
      out.durationMs += s.durationMs;
      out.count += 1;
    }
  }
  return out;
}

export interface PeriodSummaries {
  today: Summary;
  week: Summary;
  month: Summary;
  year: Summary;
  all: Summary;
}

export function periodSummaries(sessions: FinishedSession[], now: number): PeriodSummaries {
  return {
    today: summarize(sessions, startOfDay(now)),
    week: summarize(sessions, startOfWeek(now)),
    month: summarize(sessions, startOfMonth(now)),
    year: summarize(sessions, startOfYear(now)),
    all: summarize(sessions),
  };
}

export type ChartRange = 'week' | 'month' | 'year';

export interface Bucket extends Summary {
  start: number;
  end: number;
}

/**
 * Chart buckets ending at `now`:
 * week = last 7 days, month = last 30 days, year = last 12 calendar months.
 */
export function buckets(sessions: FinishedSession[], range: ChartRange, now: number): Bucket[] {
  const out: Bucket[] = [];
  if (range === 'year') {
    const d = new Date(now);
    for (let i = 11; i >= 0; i--) {
      const start = new Date(d.getFullYear(), d.getMonth() - i, 1).getTime();
      const end = new Date(d.getFullYear(), d.getMonth() - i + 1, 1).getTime();
      out.push({ start, end, ...summarize(sessions, start, end) });
    }
    return out;
  }
  const days = range === 'week' ? 7 : 30;
  const today = startOfDay(now);
  for (let i = days - 1; i >= 0; i--) {
    const start = addDays(today, -i);
    const end = addDays(start, 1);
    out.push({ start, end, ...summarize(sessions, start, end) });
  }
  return out;
}

export function activeDayKeys(sessions: FinishedSession[]): Set<string> {
  return new Set(sessions.map((s) => dayKey(s.startedAt)));
}

/** Longest run of consecutive calendar days with at least one session. */
export function longestStreak(sessions: FinishedSession[]): number {
  const days = [...activeDayKeys(sessions)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of days) {
    if (prev !== null) {
      const [y, m, d] = prev.split('-').map(Number);
      const expected = dayKey(new Date(y, m - 1, d + 1).getTime());
      run = key === expected ? run + 1 : 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prev = key;
  }
  return best;
}

/** Streak that is still alive: ends today or yesterday. */
export function currentStreak(sessions: FinishedSession[], now: number): number {
  const days = activeDayKeys(sessions);
  let cursor = startOfDay(now);
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let n = 0;
  while (days.has(dayKey(cursor))) {
    n += 1;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export function maxSessionsInOneDay(sessions: FinishedSession[]): number {
  const counts = new Map<string, number>();
  let best = 0;
  for (const s of sessions) {
    const k = dayKey(s.startedAt);
    const n = (counts.get(k) ?? 0) + 1;
    counts.set(k, n);
    best = Math.max(best, n);
  }
  return best;
}

/** Group sessions by local day, newest day first, newest session first. */
export function groupByDay(sessions: FinishedSession[]): { key: string; start: number; sessions: FinishedSession[] }[] {
  const map = new Map<string, FinishedSession[]>();
  for (const s of [...sessions].sort((a, b) => b.startedAt - a.startedAt)) {
    const k = dayKey(s.startedAt);
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(s);
  }
  return [...map.entries()].map(([key, list]) => ({ key, start: startOfDay(list[0].startedAt), sessions: list }));
}

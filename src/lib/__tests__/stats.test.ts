import { describe, expect, it } from 'vitest';
import type { FinishedSession } from '../timer';
import {
  buckets,
  currentStreak,
  groupByDay,
  longestStreak,
  maxSessionsInOneDay,
  periodSummaries,
  startOfWeek,
} from '../stats';
import { ACHIEVEMENTS, newlyUnlocked } from '../achievements';

const at = (y: number, m: number, d: number, h = 10, min = 0) => new Date(y, m - 1, d, h, min).getTime();

function session(startedAt: number, minutes: number, earned: number, pauses = 0): FinishedSession {
  return {
    id: String(startedAt),
    startedAt,
    endedAt: startedAt + minutes * 60_000,
    durationMs: minutes * 60_000,
    earned,
    currency: 'EUR',
    pauses,
  };
}

// Wednesday 18 March 2026
const NOW = at(2026, 3, 18, 15);

const data = [
  session(at(2026, 3, 18, 9), 5, 1.5), // today
  session(at(2026, 3, 16, 12), 10, 3), // Monday this week
  session(at(2026, 3, 15, 23), 4, 1), // Sunday last week
  session(at(2026, 3, 2), 6, 2), // this month
  session(at(2026, 1, 10), 8, 2.5), // this year
  session(at(2025, 12, 31), 3, 1), // last year
];

describe('statistics', () => {
  it('starts weeks on Monday', () => {
    expect(new Date(startOfWeek(NOW)).getDay()).toBe(1);
    expect(startOfWeek(NOW)).toBe(at(2026, 3, 16, 0));
  });

  it('summarises today, week, month, year and all time', () => {
    const p = periodSummaries(data, NOW);
    expect(p.today).toEqual({ earned: 1.5, durationMs: 5 * 60_000, count: 1 });
    expect(p.week.earned).toBeCloseTo(4.5);
    expect(p.month.count).toBe(4);
    expect(p.year.count).toBe(5);
    expect(p.all.count).toBe(6);
    expect(p.all.earned).toBeCloseTo(11);
  });

  it('builds chart buckets for each range', () => {
    const week = buckets(data, 'week', NOW);
    expect(week).toHaveLength(7);
    expect(week[6].earned).toBe(1.5);
    expect(week[3].earned).toBe(1); // Sunday 15th
    expect(buckets(data, 'month', NOW)).toHaveLength(30);
    const year = buckets(data, 'year', NOW);
    expect(year).toHaveLength(12);
    expect(year[11].count).toBe(4); // March
    expect(year[9].earned).toBe(2.5); // January
    expect(year[8].earned).toBe(1); // December 2025
  });

  it('computes streaks and busiest day', () => {
    const streakData = [
      session(at(2026, 3, 16), 1, 0.1),
      session(at(2026, 3, 17), 1, 0.1),
      session(at(2026, 3, 18), 1, 0.1),
      session(at(2026, 3, 18, 14), 1, 0.1),
      session(at(2026, 3, 10), 1, 0.1),
    ];
    expect(longestStreak(streakData)).toBe(3);
    expect(currentStreak(streakData, NOW)).toBe(3);
    expect(currentStreak(streakData, at(2026, 3, 21))).toBe(0);
    expect(maxSessionsInOneDay(streakData)).toBe(2);
  });

  it('counts streaks across month boundaries', () => {
    const s = [session(at(2026, 2, 28), 1, 0), session(at(2026, 3, 1), 1, 0)];
    expect(longestStreak(s)).toBe(2);
  });

  it('groups history by day, newest first', () => {
    const groups = groupByDay(data);
    expect(groups[0].sessions[0].startedAt).toBe(at(2026, 3, 18, 9));
    expect(groups).toHaveLength(6);
  });
});

describe('achievements', () => {
  it('has at least 20 achievements with unique ids and both languages', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) {
      expect(a.title.en && a.title.sl && a.description.en && a.description.sl).toBeTruthy();
    }
  });

  it('unlocks the first ones after a first session', () => {
    const s = [session(at(2026, 3, 16, 12, 10), 0.5, 0.2, 1)];
    const ids = newlyUnlocked({ sessions: s, totalEarned: 0.2, profileComplete: false }, {});
    expect(ids).toEqual(
      expect.arrayContaining(['first-deposit', 'express-lane', 'strategic-pause', 'business-lunch', 'monday-motivation']),
    );
    expect(ids).not.toContain('paid-to-sit');
    expect(ids).not.toContain('golden-throne');
  });

  it('does not report already unlocked achievements again', () => {
    const s = [session(at(2026, 3, 18), 1, 0.2)];
    const ids = newlyUnlocked({ sessions: s, totalEarned: 0.2, profileComplete: false }, { 'first-deposit': 1 });
    expect(ids).not.toContain('first-deposit');
  });

  it('unlocks money and duration milestones', () => {
    const s = [session(at(2026, 3, 18), 31, 120)];
    const ids = newlyUnlocked({ sessions: s, totalEarned: 120, profileComplete: true }, {});
    expect(ids).toEqual(
      expect.arrayContaining(['paid-to-sit', 'golden-throne', 'corporate-criminal', 'the-long-haul', 'personal-brand']),
    );
    expect(ids).not.toContain('million-dollar-dump');
  });
});

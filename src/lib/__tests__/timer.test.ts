import { describe, expect, it } from 'vitest';
import {
  createSession,
  earnedSoFar,
  elapsedMs,
  finishSession,
  formatDuration,
  formatDurationShort,
  isRunning,
  pauseSession,
  resumeSession,
} from '../timer';

const T0 = new Date(2026, 2, 2, 10, 0, 0).getTime();
const RATE = 0.01; // 1 cent per second

describe('session timer', () => {
  it('measures elapsed time from timestamps, not ticks', () => {
    const s = createSession(T0, 'a', RATE, 'EUR');
    expect(isRunning(s)).toBe(true);
    // Simulates a backgrounded tab: no updates happen for 5 minutes.
    expect(elapsedMs(s, T0 + 5 * 60_000)).toBe(5 * 60_000);
    expect(earnedSoFar(s, T0 + 100_000)).toBeCloseTo(1, 10);
  });

  it('excludes paused time', () => {
    let s = createSession(T0, 'a', RATE, 'EUR');
    s = pauseSession(s, T0 + 60_000);
    expect(isRunning(s)).toBe(false);
    // Time passes while paused.
    expect(elapsedMs(s, T0 + 10 * 60_000)).toBe(60_000);
    s = resumeSession(s, T0 + 10 * 60_000);
    expect(elapsedMs(s, T0 + 11 * 60_000)).toBe(120_000);
  });

  it('ignores repeated pause or resume calls', () => {
    let s = createSession(T0, 'a', RATE, 'EUR');
    s = pauseSession(s, T0 + 1000);
    const again = pauseSession(s, T0 + 5000);
    expect(again).toBe(s);
    s = resumeSession(s, T0 + 2000);
    expect(resumeSession(s, T0 + 3000)).toBe(s);
  });

  it('never produces negative time when the clock moves backwards', () => {
    const s = createSession(T0, 'a', RATE, 'EUR');
    expect(elapsedMs(s, T0 - 10_000)).toBe(0);
    const paused = pauseSession(s, T0 - 10_000);
    expect(elapsedMs(paused, T0)).toBe(0);
  });

  it('finishes with duration, earnings and pause count', () => {
    let s = createSession(T0, 'a', RATE, 'EUR');
    s = pauseSession(s, T0 + 30_000);
    s = resumeSession(s, T0 + 90_000);
    const done = finishSession(s, T0 + 120_000);
    expect(done.durationMs).toBe(60_000);
    expect(done.earned).toBeCloseTo(0.6, 10);
    expect(done.pauses).toBe(1);
    expect(done.startedAt).toBe(T0);
    expect(done.endedAt).toBe(T0 + 120_000);
    expect(done.currency).toBe('EUR');
  });

  it('finishing while paused uses the pause time as the end', () => {
    let s = createSession(T0, 'a', RATE, 'EUR');
    s = pauseSession(s, T0 + 45_000);
    const done = finishSession(s, T0 + 600_000);
    expect(done.durationMs).toBe(45_000);
    expect(done.endedAt).toBe(T0 + 45_000);
  });

  it('formats durations', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65_000)).toBe('01:05');
    expect(formatDuration(3_725_000)).toBe('1:02:05');
    expect(formatDurationShort(42_000)).toBe('42s');
    expect(formatDurationShort(252_000)).toBe('4m 12s');
    expect(formatDurationShort(3_900_000)).toBe('1h 05m');
  });
});

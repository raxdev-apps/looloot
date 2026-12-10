import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENT_XP,
  TOILETS,
  buyStatus,
  levelFor,
  priceIn,
  sessionXp,
  toiletById,
  totalXp,
  walletBalance,
  type Purchase,
} from '../economy';
import { createSession, finishSession, type FinishedSession } from '../timer';

const s = (minutes: number, earned: number, coins?: number, currency = 'EUR'): FinishedSession => ({
  id: String(Math.random()),
  startedAt: 0,
  endedAt: minutes * 60_000,
  durationMs: minutes * 60_000,
  earned,
  coins,
  currency,
  pauses: 0,
});

describe('market toilets', () => {
  it('sells toilets for 50, 100 and 200 with level gates and the gold one at level 5 paying 300%', () => {
    const paid = TOILETS.filter((t) => t.priceEur > 0);
    expect(paid.map((t) => t.priceEur)).toEqual([50, 100, 200]);
    expect(paid.map((t) => t.level)).toEqual([1, 3, 5]);
    expect(toiletById('golden').multiplier).toBe(3);
    expect(toiletById('nope').id).toBe('classic');
  });

  it('converts prices to friendly local amounts', () => {
    expect(priceIn('EUR', 50)).toBe(50);
    expect(priceIn('USD', 200)).toBe(200);
    expect(priceIn('JPY', 50)).toBe(8000);
    expect(priceIn('SEK', 50)).toBe(550);
    expect(priceIn('HUF', 200)).toBe(80000);
    expect(priceIn('EUR', 0)).toBe(0);
  });
});

describe('xp and levels', () => {
  it('gives 10 XP per session plus 2 per minute, capped at 30 minutes', () => {
    expect(sessionXp({ durationMs: 30_000 })).toBe(10);
    expect(sessionXp({ durationMs: 7 * 60_000 + 59_000 })).toBe(24);
    expect(sessionXp({ durationMs: 90 * 60_000 })).toBe(70);
  });

  it('adds achievement XP', () => {
    expect(totalXp([{ durationMs: 5 * 60_000 }], 2)).toBe(20 + 2 * ACHIEVEMENT_XP);
  });

  it('maps XP to levels 1 to 5', () => {
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100).level).toBe(2);
    expect(levelFor(450)).toMatchObject({ level: 3, floor: 300, next: 600, progress: 0.5 });
    expect(levelFor(1000)).toMatchObject({ level: 5, next: null, progress: 1 });
    expect(levelFor(99999).level).toBe(5);
  });
});

describe('wallet', () => {
  it('collects coins, counts old sessions 1:1 and subtracts purchases', () => {
    const sessions = [s(5, 10, 30), s(5, 4), s(5, 99, 99, 'USD')];
    const purchases: Purchase[] = [{ id: 'turbo', price: 20, currency: 'EUR', at: 1 }];
    expect(walletBalance(sessions, purchases, 'EUR')).toBe(30 + 4 - 20);
  });

  it('applies the equipped toilet multiplier to coins but not to real earnings', () => {
    const live = createSession(0, 'x', 0.01, 'EUR', 3, 'golden');
    const done = finishSession(live, 100_000);
    expect(done.earned).toBeCloseTo(1, 10);
    expect(done.coins).toBeCloseTo(3, 10);
    expect(done.toilet).toBe('golden');
  });

  it('decides whether a toilet can be bought', () => {
    const turbo = toiletById('turbo');
    const golden = toiletById('golden');
    expect(buyStatus(toiletById('classic'), [], 1, 0, 'EUR')).toBe('owned');
    expect(buyStatus(turbo, [], 1, 49.99, 'EUR')).toBe('short');
    expect(buyStatus(turbo, [], 1, 50, 'EUR')).toBe('ok');
    expect(buyStatus(turbo, ['turbo'], 1, 500, 'EUR')).toBe('owned');
    expect(buyStatus(golden, [], 4, 1000, 'EUR')).toBe('locked');
    expect(buyStatus(golden, [], 5, 1000, 'EUR')).toBe('ok');
  });
});

describe('strong currencies', () => {
  it('supports the strongest currencies with sensible market prices', async () => {
    const { CURRENCIES } = await import('../format');
    const { CURRENCY_RATE } = await import('../economy');
    for (const c of ['KWD', 'BHD', 'OMR', 'JOD', 'KYD', 'GBP', 'CHF', 'USD']) expect(CURRENCIES).toContain(c);
    for (const c of CURRENCIES) expect(CURRENCY_RATE[c] > 0).toBe(true);
    expect([priceIn('KWD', 50), priceIn('KWD', 100), priceIn('KWD', 200)]).toEqual([17, 33, 66]);
    expect(priceIn('BHD', 200)).toBe(82);
  });
});

describe('invites', () => {
  it('builds hash-safe invite codes and links', async () => {
    const { inviteCode, inviteLink, parseInvite } = await import('../economy');
    expect(inviteCode('Žiga Novak')).toBe('ZigaNovak');
    expect(inviteCode('🚽')).toBe('friend');
    expect(inviteCode('A'.repeat(40))).toHaveLength(20);
    expect(inviteLink('https://raxdev-apps.github.io/looloot/#app-meter', 'Janez')).toBe('https://raxdev-apps.github.io/looloot/#invite-Janez');
    expect(parseInvite('#invite-Janez')).toBe('Janez');
    expect(parseInvite('#/invite-Janez')).toBe('Janez');
    expect(parseInvite('#invite-<script>')).toBe(null);
    expect(parseInvite('#app-shop')).toBe(null);
  });

  it('adds bonuses in the wallet currency only', async () => {
    const { walletBalance } = await import('../economy');
    const bonuses = [
      { reason: 'invite' as const, amount: 10, currency: 'EUR', at: 1 },
      { reason: 'share' as const, amount: 5, currency: 'USD', at: 2 },
    ];
    expect(walletBalance([], [], 'EUR', bonuses)).toBe(10);
    expect(walletBalance([], [{ id: 'turbo', price: 8, currency: 'EUR', at: 3 }], 'EUR', bonuses)).toBe(2);
  });
});

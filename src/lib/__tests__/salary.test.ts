import { describe, expect, it } from 'vitest';
import {
  WEEKS_PER_MONTH,
  earningsForDuration,
  projectYearly,
  ratePerHour,
  ratePerMinute,
  ratePerSecond,
  roundMoney,
  validatePay,
  workingSecondsPerMonth,
} from '../salary';

const standard = { monthlySalary: 3000, hoursPerDay: 8, daysPerWeek: 5 };

describe('salary calculations', () => {
  it('computes working seconds in an average month', () => {
    // 8h × 5 days × 52/12 weeks = 173.33 hours
    expect(workingSecondsPerMonth(8, 5)).toBeCloseTo(8 * 3600 * 5 * WEEKS_PER_MONTH, 6);
    expect(workingSecondsPerMonth(8, 5) / 3600).toBeCloseTo(173.333, 3);
  });

  it('derives hourly, per-minute and per-second rates', () => {
    expect(ratePerHour(standard)).toBeCloseTo(3000 / 173.3333, 4); // ≈ 17.31
    expect(ratePerMinute(standard)).toBeCloseTo(ratePerHour(standard) / 60, 10);
    expect(ratePerSecond(standard)).toBeCloseTo(ratePerHour(standard) / 3600, 12);
  });

  it('pays a full month for a full month of working time', () => {
    const rate = ratePerSecond(standard);
    const monthMs = workingSecondsPerMonth(8, 5) * 1000;
    expect(earningsForDuration(monthMs, rate)).toBeCloseTo(3000, 6);
  });

  it('pays proportionally for a 10 minute visit', () => {
    const rate = ratePerSecond(standard);
    expect(roundMoney(earningsForDuration(10 * 60_000, rate))).toBe(2.88);
  });

  it('scales with part-time schedules', () => {
    const partTime = { monthlySalary: 1500, hoursPerDay: 4, daysPerWeek: 5 };
    expect(ratePerSecond(partTime)).toBeCloseTo(ratePerSecond(standard), 12);
  });

  it('returns zero for invalid input instead of NaN or Infinity', () => {
    expect(ratePerSecond({ monthlySalary: 0, hoursPerDay: 8, daysPerWeek: 5 })).toBe(0);
    expect(ratePerSecond({ monthlySalary: 3000, hoursPerDay: 0, daysPerWeek: 5 })).toBe(0);
    expect(ratePerSecond({ monthlySalary: NaN, hoursPerDay: 8, daysPerWeek: 5 })).toBe(0);
    expect(earningsForDuration(-5000, 1)).toBe(0);
    expect(earningsForDuration(5000, NaN)).toBe(0);
  });

  it('validates every field', () => {
    expect(validatePay(standard).ok).toBe(true);
    const bad = validatePay({ monthlySalary: -1, hoursPerDay: 25, daysPerWeek: 8 });
    expect(bad.ok).toBe(false);
    expect(Object.keys(bad.errors).sort()).toEqual(['daysPerWeek', 'hoursPerDay', 'monthlySalary']);
  });

  it('rounds money half away from zero', () => {
    expect(roundMoney(1.005)).toBe(1.01);
    expect(roundMoney(2.344)).toBe(2.34);
    expect(roundMoney(-1.005)).toBe(-1.01);
    expect(roundMoney(0.12345, 4)).toBe(0.1235);
  });

  it('projects yearly earnings from active days', () => {
    expect(projectYearly(10, 5, 5)).toBe(2 * 260);
    expect(projectYearly(0, 0, 5)).toBe(0);
  });
});

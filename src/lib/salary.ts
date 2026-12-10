/**
 * Salary maths. Everything here is pure and unit-tested.
 *
 * Model: the monthly salary pays for the working time in an average month.
 * An average month has 52 / 12 ≈ 4.333 weeks.
 */

export const WEEKS_PER_MONTH = 52 / 12;

export interface PayInput {
  monthlySalary: number;
  hoursPerDay: number;
  daysPerWeek: number;
}

export interface PayValidation {
  ok: boolean;
  errors: Partial<Record<keyof PayInput, string>>;
}

/** Validation keys map to i18n messages in the UI. */
export function validatePay(input: PayInput): PayValidation {
  const errors: PayValidation['errors'] = {};
  if (!Number.isFinite(input.monthlySalary) || input.monthlySalary <= 0) {
    errors.monthlySalary = 'errSalary';
  } else if (input.monthlySalary > 100_000_000) {
    errors.monthlySalary = 'errSalaryHigh';
  }
  if (!Number.isFinite(input.hoursPerDay) || input.hoursPerDay < 0.5 || input.hoursPerDay > 24) {
    errors.hoursPerDay = 'errHours';
  }
  if (!Number.isFinite(input.daysPerWeek) || input.daysPerWeek < 1 || input.daysPerWeek > 7) {
    errors.daysPerWeek = 'errDays';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

/** Paid working seconds in an average month. */
export function workingSecondsPerMonth(hoursPerDay: number, daysPerWeek: number): number {
  return hoursPerDay * 3600 * daysPerWeek * WEEKS_PER_MONTH;
}

/** Money earned per second of paid working time. Returns 0 for invalid input. */
export function ratePerSecond(input: PayInput): number {
  if (!validatePay(input).ok) return 0;
  return input.monthlySalary / workingSecondsPerMonth(input.hoursPerDay, input.daysPerWeek);
}

export function ratePerMinute(input: PayInput): number {
  return ratePerSecond(input) * 60;
}

export function ratePerHour(input: PayInput): number {
  return ratePerSecond(input) * 3600;
}

/** Working days in an average year for the given schedule. */
export function workingDaysPerYear(daysPerWeek: number): number {
  return daysPerWeek * 52;
}

/** Earnings for a duration in milliseconds at a per-second rate. Negative durations earn nothing. */
export function earningsForDuration(durationMs: number, perSecond: number): number {
  if (!Number.isFinite(durationMs) || durationMs <= 0 || !Number.isFinite(perSecond) || perSecond <= 0) {
    return 0;
  }
  return (durationMs / 1000) * perSecond;
}

/** Rounds half away from zero, avoiding binary float surprises like 1.005 → 1.00. */
export function roundMoney(amount: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.sign(amount) * Math.round((Math.abs(amount) + Number.EPSILON) * factor) / factor;
}

/**
 * Yearly projection: average earned per active day in the window,
 * scaled to the working days of a year. Returns 0 without data.
 */
export function projectYearly(totalEarned: number, activeDays: number, daysPerWeek: number): number {
  if (activeDays <= 0 || totalEarned <= 0) return 0;
  return (totalEarned / activeDays) * workingDaysPerYear(daysPerWeek);
}

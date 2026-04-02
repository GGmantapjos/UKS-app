import { toZonedTime, fromZonedTime, format as formatTZ } from 'date-fns-tz';
import { startOfDay as fnsStartOfDay, endOfDay as fnsEndOfDay, subDays as fnsSubDays } from 'date-fns';

const TIMEZONE = 'Asia/Jakarta';

/** 
 * Returns the current Date in WIB timezone equivalent.
 * NOT to be used for storing in DB if DB expects UTC, but good for local time calculations.
 */
export function nowWIB(): Date {
  return toZonedTime(new Date(), TIMEZONE);
}

/** 
 * Gets the start of the day in WIB, and returns the equivalent UTC Date for database queries.
 */
export function startOfDayWIB(date: Date = new Date()): Date {
  const zoned = toZonedTime(date, TIMEZONE);
  const start = fnsStartOfDay(zoned);
  return fromZonedTime(start, TIMEZONE);
}

/** 
 * Gets the end of the day in WIB, and returns the equivalent UTC Date for database queries.
 */
export function endOfDayWIB(date: Date = new Date()): Date {
  const zoned = toZonedTime(date, TIMEZONE);
  const end = fnsEndOfDay(zoned);
  return fromZonedTime(end, TIMEZONE);
}

/** 
 * Subtracts days based on WIB time, and returns the equivalent UTC Date.
 */
export function subDaysWIB(date: Date = new Date(), amount: number): Date {
  const zoned = toZonedTime(date, TIMEZONE);
  const sub = fnsSubDays(zoned, amount);
  return fromZonedTime(sub, TIMEZONE);
}

/** 
 * Formats a Date into a string in WIB timezone.
 */
export function formatWIB(date: Date | string | number, formatStr: string, options?: any): string {
  return formatTZ(date, formatStr, { ...options, timeZone: TIMEZONE });
}

/**
 * Get accurate UTC start and end bounds for a specific year and month in WIB
 */
export function getMonthBoundsWIB(year: number, month: number) {
  const localStart = toZonedTime(new Date(), TIMEZONE);
  localStart.setFullYear(year, month - 1, 1);
  localStart.setHours(0, 0, 0, 0);
  
  const localEnd = toZonedTime(new Date(), TIMEZONE);
  localEnd.setFullYear(year, month, 0);
  localEnd.setHours(23, 59, 59, 999);
  
  return {
    startDate: fromZonedTime(localStart, TIMEZONE).toISOString(),
    endDate: fromZonedTime(localEnd, TIMEZONE).toISOString()
  };
}

import { format } from 'date-fns';

export interface ClockDisplayParts {
  digits: [string, string, string, string, string, string];
  showHours: boolean;
  showSeconds: boolean;
  ampm?: 'AM' | 'PM';
  dateLabel: string;
}

/**
 * Formats remaining milliseconds for Focus/Break countdown into 4 or 6 flip-card digits.
 * Uses Math.ceil on seconds so 25:00 displays as 25:00 until the first second elapses,
 * and drops to 00:00 cleanly at completion.
 */
export function formatCountdownDigits(remainingMs: number): {
  digits: string[];
  hasHours: boolean;
} {
  const clamped = Math.max(0, remainingMs);
  const totalSeconds = Math.ceil(clamped / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    const hh = String(Math.min(99, hours)).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    return {
      digits: [hh[0], hh[1], mm[0], mm[1], ss[0], ss[1]],
      hasHours: true,
    };
  }

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return {
    digits: [mm[0], mm[1], ss[0], ss[1]],
    hasHours: false,
  };
}

/**
 * Formats elapsed milliseconds for Stopwatch mode into 6 flip-card digits (HH:MM:SS).
 */
export function formatStopwatchDigits(elapsedMs: number): string[] {
  const clamped = Math.max(0, elapsedMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const hours = Math.floor(totalSeconds / 3600) % 100;
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return [hh[0], hh[1], mm[0], mm[1], ss[0], ss[1]];
}

/**
 * Formats elapsed milliseconds into readable lap string HH:MM:SS.cc.
 */
export function formatLapDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalCentis = Math.floor(clamped / 10);
  const centis = totalCentis % 100;
  const totalSeconds = Math.floor(totalCentis / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

/**
 * Formats current local or custom-timezone time into flip-card digits and date label.
 */
export function formatClockParts(
  now: Date,
  use24Hour: boolean,
  showSeconds: boolean,
  timeZone?: string
): ClockDisplayParts {
  let targetDate = now;

  if (timeZone && timeZone !== 'local') {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).formatToParts(now);

      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
      const hr = get('hour') === 24 ? 0 : get('hour');
      targetDate = new Date(
        get('year'),
        get('month') - 1,
        get('day'),
        hr,
        get('minute'),
        get('second')
      );
    } catch {
      targetDate = now;
    }
  }

  const rawHours = targetDate.getHours();
  const minutes = targetDate.getMinutes();
  const seconds = targetDate.getSeconds();

  let displayHours = rawHours;
  let ampm: 'AM' | 'PM' | undefined;

  if (!use24Hour) {
    ampm = rawHours >= 12 ? 'PM' : 'AM';
    displayHours = rawHours % 12;
    if (displayHours === 0) displayHours = 12;
  }

  const hh = String(displayHours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return {
    digits: [hh[0], hh[1], mm[0], mm[1], ss[0], ss[1]],
    showHours: true,
    showSeconds,
    ampm,
    dateLabel: format(targetDate, 'EEEE, d MMMM yyyy'),
  };
}

/**
 * Formats total focus seconds into a concise human string like "2h 15m" or "45m".
 */
export function formatTotalMinutes(totalSeconds: number): string {
  const mins = Math.round(totalSeconds / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export const COMMON_TIMEZONES = [
  { label: 'Local System Time', value: 'local' },
  { label: 'UTC', value: 'UTC' },
  { label: 'New York (EST/EDT)', value: 'America/New_York' },
  { label: 'Los Angeles (PST/PDT)', value: 'America/Los_Angeles' },
  { label: 'London (GMT/BST)', value: 'Europe/London' },
  { label: 'Berlin (CET/CEST)', value: 'Europe/Berlin' },
  { label: 'India (IST)', value: 'Asia/Kolkata' },
  { label: 'Tokyo (JST)', value: 'Asia/Tokyo' },
  { label: 'Sydney (AEST/AEDT)', value: 'Australia/Sydney' },
];


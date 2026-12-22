const IST_OFFSET = '+05:30';
const IST_TIMEZONE = 'Asia/Kolkata';

const NAIVE_DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const NAIVE_DATE_TIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/;
const HAS_TZ_RE = /(?:Z|[+-]\d{2}:\d{2}|[+-]\d{4})$/i;

/**
 * Parse a date/time value entered in frontmatter or Pages CMS.
 * Naive values (without an explicit timezone offset) are always interpreted
 * as Asia/Kolkata (IST, UTC+05:30).
 */
export function parseISTDate(
  value: unknown,
  fieldName = 'publishedAt',
  contextLabel = 'entry'
): Date {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new Error(
        `Invalid "${fieldName}" date in ${contextLabel}. Please provide a valid date and time (e.g. 2026-12-22T14:58).`
      );
    }
    return value;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      `Missing required "${fieldName}" publish time in ${contextLabel}. Every post and media item must have a publish time in IST (e.g. 2026-12-22T14:58).`
    );
  }

  const raw = value.trim();

  if (NAIVE_DATE_ONLY_RE.test(raw)) {
    const parsed = new Date(`${raw}T00:00:00${IST_OFFSET}`);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid "${fieldName}" value "${raw}" in ${contextLabel}.`);
    }
    return parsed;
  }

  const dtMatch = raw.match(NAIVE_DATE_TIME_RE);
  if (dtMatch && !HAS_TZ_RE.test(raw)) {
    const [, y, m, d, hh, mm, ss = '00', ms] = dtMatch;
    const frac = ms ? `.${ms.slice(0, 3).padEnd(3, '0')}` : '';
    const parsed = new Date(`${y}-${m}-${d}T${hh}:${mm}:${ss}${frac}${IST_OFFSET}`);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid "${fieldName}" value "${raw}" in ${contextLabel}.`);
    }
    return parsed;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(
      `Invalid "${fieldName}" value "${raw}" in ${contextLabel}. Use a format like 2026-12-22T14:58 (treated as IST).`
    );
  }
  return parsed;
}

/**
 * Format a Date strictly in IST as: "22 December 2026, 2:58 PM IST"
 */
export function formatIST(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const day = get('day');
  const month = get('month');
  const year = get('year');
  const hour = get('hour');
  const minute = get('minute');
  const dayPeriod = get('dayPeriod').toUpperCase();

  return `${day} ${month} ${year}, ${hour}:${minute} ${dayPeriod} IST`;
}

/**
 * Return an ISO 8601 string representing the timestamp for <time datetime="...">.
 */
export function toISOTimestamp(date: Date): string {
  return date.toISOString();
}

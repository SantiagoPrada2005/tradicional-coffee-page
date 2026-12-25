export const ALLOWED_EVENT_TYPES = [
  'pageview',
  'view_content',
  'add_to_cart',
  'initiate_checkout',
  'purchase',
  'link_click',
] as const;

export type AllowedEventType = (typeof ALLOWED_EVENT_TYPES)[number];

const ALLOWED_EVENT_SET = new Set<string>(ALLOWED_EVENT_TYPES);

/** Colombia stays on UTC-5 year-round (no DST). */
export const COLOMBIA_OFFSET_MS = 5 * 60 * 60 * 1000;
export const COLOMBIA_TIMEZONE = 'America/Bogota' as const;

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|duckduckbot|yandex|baiduspider|semrush|ahrefs|mj12bot|lighthouse|pagespeed|headlesschrome|phantomjs|puppeteer|playwright|facebookexternalhit|facebot|instagram|whatsapp|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|pinterest|preview|curl\/|wget\/|python-requests|go-http-client|uptime|pingdom|statuscake|gtmetrix/i;

export function isAllowedEventType(value: string): value is AllowedEventType {
  return ALLOWED_EVENT_SET.has(value);
}

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERN.test(userAgent);
}

export function isInternalPath(path: string | null | undefined): boolean {
  if (!path) return false;
  return path.startsWith('/admin') || path.startsWith('/api');
}

export function detectDeviceType(userAgent: string | null | undefined): 'mobile' | 'desktop' | 'tablet' {
  const ua = userAgent || '';
  if (/tablet|ipad|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    return 'tablet';
  }
  if (/mobile|android|iphone|ipod|blackberry|opera mini|iemobile/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

export function sanitizeString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export function sanitizePath(value: unknown): string {
  if (typeof value !== 'string') return '/';
  const trimmed = value.trim();
  if (!trimmed) return '/';
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  // Strip query string / hash so paths aggregate consistently
  const pathOnly = withSlash.split(/[?#]/, 1)[0] || '/';
  return pathOnly.slice(0, 256);
}

export function sanitizeMoneyValue(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100) / 100;
}

/**
 * Formats a Date into SQLite CURRENT_TIMESTAMP compatible UTC format: 'YYYY-MM-DD HH:MM:SS'
 */
export function formatSqliteUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
}

/**
 * Parses either SQLite UTC ('YYYY-MM-DD HH:MM:SS') or ISO ('YYYY-MM-DDTHH:MM:SSZ') into epoch ms.
 */
export function parseUtcTimestamp(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Already has timezone info
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const parsed = Date.parse(trimmed);
    return Number.isNaN(parsed) ? null : parsed;
  }

  // SQLite CURRENT_TIMESTAMP format: 'YYYY-MM-DD HH:MM:SS' (UTC)
  const normalized = trimmed.replace(' ', 'T') + 'Z';
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Converts a UTC epoch ms timestamp into Colombia local date ('YYYY-MM-DD') and hour (0..23).
 */
export function toColombiaDateParts(epochMs: number): { date: string; hour: number } {
  const local = new Date(epochMs - COLOMBIA_OFFSET_MS);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  return {
    date: `${y}-${m}-${d}`,
    hour: local.getUTCHours(),
  };
}

/**
 * Converts a Colombia local date string 'YYYY-MM-DD' into the UTC SQLite timestamp for 00:00:00 local time.
 */
export function colombiaDateStartToSqliteUtc(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcMs = Date.UTC(y, m - 1, d, 0, 0, 0) + COLOMBIA_OFFSET_MS;
  return formatSqliteUtc(new Date(utcMs));
}

export function isValidDateStr(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function addDaysToDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDaysInclusive(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const start = Date.UTC(fy, fm - 1, fd);
  const end = Date.UTC(ty, tm - 1, td);
  return Math.floor((end - start) / 86_400_000) + 1;
}

export function buildDateRangeList(from: string, to: string): string[] {
  const days = diffDaysInclusive(from, to);
  const result: string[] = [];
  for (let i = 0; i < days; i++) {
    result.push(addDaysToDateStr(from, i));
  }
  return result;
}

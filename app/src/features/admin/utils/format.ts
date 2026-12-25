import { parseUtcTimestamp, toColombiaDateParts } from '../../../lib/analyticsShared';

const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function formatCop(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  })
    .format(safe)
    .replace('COP', '')
    .trim();
}

export function formatCopCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  if (abs >= 1_000_000) {
    const val = (safe / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1).replace('.', ',');
    return `$${val}M`;
  }
  if (abs >= 1_000) {
    const val = (safe / 1_000).toFixed(abs >= 100_000 ? 0 : 0);
    return `$${val}k`;
  }
  return `$${Math.round(safe)}`;
}

export function formatCountCompact(count: number): string {
  const safe = Number.isFinite(count) ? count : 0;
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1).replace('.', ',')}M`;
  if (safe >= 10_000) return `${Math.round(safe / 1_000)}k`;
  if (safe >= 1_000) return `${(safe / 1_000).toFixed(1).replace('.', ',')}k`;
  return Math.round(safe).toLocaleString('es-CO');
}

export function formatPct(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = Number.isInteger(safe) ? String(safe) : safe.toFixed(1).replace('.', ',');
  return `${formatted}%`;
}

export function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!Number.isFinite(monthIdx) || !Number.isFinite(day)) return dateStr;
  return `${day} ${MONTHS_SHORT[monthIdx] || ''}`;
}

export function formatDateRangeLabel(from: string, to: string): string {
  if (from === to) return formatShortDate(from);
  return `${formatShortDate(from)} – ${formatShortDate(to)}`;
}

export function formatHourLabel(hour: number): string {
  const h = Math.max(0, Math.min(23, Math.floor(hour)));
  return `${String(h).padStart(2, '0')}:00`;
}

export function formatColombiaDateTime(rawUtc: string): string {
  const epoch = parseUtcTimestamp(rawUtc);
  if (epoch === null) return '—';
  const { date, hour } = toColombiaDateParts(epoch);
  const local = new Date(epoch - 5 * 60 * 60 * 1000);
  const minute = String(local.getUTCMinutes()).padStart(2, '0');
  const suffix = hour >= 12 ? 'p. m.' : 'a. m.';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${formatShortDate(date)}, ${hour12}:${minute} ${suffix}`;
}

export interface DeltaInfo {
  label: string;
  tone: 'positive' | 'negative' | 'neutral';
}

export function computeDelta(current: number, previous: number, unit: 'pct' | 'pp' = 'pct'): DeltaInfo {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) {
    return { label: 'Sin datos previos', tone: 'neutral' };
  }
  if (unit === 'pp') {
    if (previous === 0 && current === 0) return { label: '0,0 pp', tone: 'neutral' };
    const diff = Number((current - previous).toFixed(1));
    if (diff === 0) return { label: 'Sin cambio', tone: 'neutral' };
    const sign = diff > 0 ? '+' : '';
    return {
      label: `${sign}${diff.toFixed(1).replace('.', ',')} pp`,
      tone: diff > 0 ? 'positive' : 'negative',
    };
  }
  if (previous <= 0) {
    if (current <= 0) return { label: 'Sin cambio', tone: 'neutral' };
    return { label: 'Nuevo vs 0', tone: 'positive' };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return { label: '0%', tone: 'neutral' };
  const sign = pct > 0 ? '+' : '';
  return {
    label: `${sign}${pct}%`,
    tone: pct > 0 ? 'positive' : 'negative',
  };
}

export function getEventMeta(eventType: string): {
  label: string;
  badgeClass: string;
} {
  switch (eventType) {
    case 'purchase':
      return {
        label: 'Pedido WhatsApp',
        badgeClass: 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/35',
      };
    case 'initiate_checkout':
      return {
        label: 'Abrió checkout',
        badgeClass: 'bg-[#EAB308]/15 text-[#FDE047] border-[#EAB308]/35',
      };
    case 'add_to_cart':
      return {
        label: 'Agregó carrito',
        badgeClass: 'bg-[#3B82F6]/15 text-[#93C5FD] border-[#3B82F6]/35',
      };
    case 'view_content':
      return {
        label: 'Vio producto',
        badgeClass: 'bg-[#C49C64]/15 text-[#E2C38F] border-[#C49C64]/35',
      };
    case 'link_click':
      return {
        label: 'Clic enlace',
        badgeClass: 'bg-[#14B8A6]/15 text-[#5EEAD4] border-[#14B8A6]/35',
      };
    case 'link_click_legacy':
      return {
        label: 'Clic histórico',
        badgeClass: 'bg-[#F97316]/15 text-[#FDBA74] border-[#F97316]/35',
      };
    case 'pageview':
    default:
      return {
        label: 'Visita',
        badgeClass: 'bg-[#2B1B12] text-[#D4C4B5] border-[#4A3425]',
      };
  }
}

export function getDeviceLabel(device: string | null | undefined): string {
  switch ((device || '').toLowerCase()) {
    case 'mobile':
      return 'Móvil';
    case 'tablet':
      return 'Tablet';
    case 'desktop':
      return 'Computador';
    default:
      return 'Web';
  }
}

export function getTodayColombiaDate(): string {
  return toColombiaDateParts(Date.now()).date;
}

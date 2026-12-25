import {
  COLOMBIA_TIMEZONE,
  addDaysToDateStr,
  buildDateRangeList,
  colombiaDateStartToSqliteUtc,
  diffDaysInclusive,
  isInternalPath,
  isValidDateStr,
  parseUtcTimestamp,
  toColombiaDateParts,
} from './analyticsShared';
import type {
  CampaignMetricItem,
  DailyMetricPoint,
  DeviceMetricItem,
  FunnelStage,
  HourlyMetricPoint,
  LocationMetricItem,
  MetricsPeriod,
  MetricsRangePreset,
  MetricsResponse,
  MetricsSummary,
  PreviousMetricsSummary,
  ProductMetricItem,
  RecentEventItem,
  SourceMetricItem,
  TagMetricItem,
} from '../features/admin/types/metrics';

export interface RawAnalyticsRow {
  id: number;
  sessionId: string;
  eventType: string;
  path: string;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  tag?: string | null;
  deviceType?: string | null;
  country?: string | null;
  city?: string | null;
  value?: number | null;
  metadata?: string | null;
  createdAt: string;
}

export const MAX_RANGE_DAYS = 366;
export const MAX_RECENT_EVENTS = 40;

const VALID_PRESETS = new Set<string>(['today', '7d', '30d', '90d', 'custom']);

export interface ResolvedPeriodResult {
  period: MetricsPeriod;
  currentStartUtc: string;
  currentEndUtcExclusive: string;
  prevStartUtc: string;
  prevEndUtcExclusive: string;
}

export function resolveMetricsPeriod(
  params: {
    range?: string | null;
    from?: string | null;
    to?: string | null;
  },
  nowMs: number = Date.now()
): { ok: true; value: ResolvedPeriodResult } | { ok: false; error: string } {
  const rawRange = (params.range || '30d').toLowerCase();
  const range: MetricsRangePreset = VALID_PRESETS.has(rawRange)
    ? (rawRange as MetricsRangePreset)
    : '30d';

  const todayCol = toColombiaDateParts(nowMs).date;
  let from: string;
  let to: string;

  if (range === 'today') {
    from = todayCol;
    to = todayCol;
  } else if (range === '7d') {
    from = addDaysToDateStr(todayCol, -6);
    to = todayCol;
  } else if (range === '30d') {
    from = addDaysToDateStr(todayCol, -29);
    to = todayCol;
  } else if (range === '90d') {
    from = addDaysToDateStr(todayCol, -89);
    to = todayCol;
  } else {
    if (!isValidDateStr(params.from) || !isValidDateStr(params.to)) {
      return { ok: false, error: 'Fechas inválidas. Usa formato YYYY-MM-DD.' };
    }
    if (params.from > params.to) {
      return { ok: false, error: 'La fecha inicial no puede ser mayor que la final.' };
    }
    from = params.from;
    to = params.to;
  }

  const days = diffDaysInclusive(from, to);
  if (days < 1 || days > MAX_RANGE_DAYS) {
    return {
      ok: false,
      error: `El rango debe estar entre 1 y ${MAX_RANGE_DAYS} días.`,
    };
  }

  const prevTo = addDaysToDateStr(from, -1);
  const prevFrom = addDaysToDateStr(prevTo, -(days - 1));

  return {
    ok: true,
    value: {
      period: {
        range,
        from,
        to,
        days,
        prevFrom,
        prevTo,
        timezone: COLOMBIA_TIMEZONE,
      },
      currentStartUtc: colombiaDateStartToSqliteUtc(from),
      currentEndUtcExclusive: colombiaDateStartToSqliteUtc(addDaysToDateStr(to, 1)),
      prevStartUtc: colombiaDateStartToSqliteUtc(prevFrom),
      prevEndUtcExclusive: colombiaDateStartToSqliteUtc(addDaysToDateStr(prevTo, 1)),
    },
  };
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Number(value.toFixed(1))));
}

function roundPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Number(value.toFixed(1));
}

function safeParseMetadata(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return null;
  }
  return null;
}

function toPositiveNumber(value: unknown, fallback = 0): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

function toProductKey(id: unknown, name: unknown): { id: string; name: string } | null {
  const nameStr = typeof name === 'string' && name.trim() ? name.trim() : null;
  const idStr =
    typeof id === 'string' || typeof id === 'number' ? String(id).trim() : null;
  if (!idStr && !nameStr) return null;
  return {
    id: idStr || (nameStr ? nameStr.toLowerCase().replace(/\s+/g, '-') : 'unknown'),
    name: nameStr || `Producto ${idStr}`,
  };
}

function normalizeDevice(raw: string | null | undefined): 'mobile' | 'desktop' | 'tablet' {
  const d = (raw || '').toLowerCase();
  if (d === 'mobile') return 'mobile';
  if (d === 'tablet') return 'tablet';
  return 'desktop';
}

const COUNTRY_NAMES: Record<string, string> = {
  CO: 'Colombia',
  US: 'Estados Unidos',
  MX: 'México',
  ES: 'España',
  AR: 'Argentina',
  CL: 'Chile',
  PE: 'Perú',
  EC: 'Ecuador',
  VE: 'Venezuela',
  PA: 'Panamá',
};

function formatLocationLabel(city: string | null, country: string): string {
  const cleanCity = city?.trim();
  const cleanCountry = (country || 'CO').toUpperCase();
  if (cleanCity) return `${cleanCity}, ${cleanCountry}`;
  return COUNTRY_NAMES[cleanCountry] || cleanCountry;
}

function isLegacyLinkClick(ev: RawAnalyticsRow): boolean {
  return ev.eventType === 'pageview' && Boolean(ev.sessionId?.startsWith('link_'));
}

function isCleanLinkClick(ev: RawAnalyticsRow): boolean {
  return ev.eventType === 'link_click';
}

function buildProductSummary(ev: RawAnalyticsRow, meta: Record<string, unknown> | null): string | null {
  if (!meta) return null;

  if (ev.eventType === 'purchase' || ev.eventType === 'initiate_checkout') {
    const items = Array.isArray(meta.items) ? meta.items : [];
    if (items.length > 0) {
      const first = items[0] as Record<string, unknown>;
      const qty = toPositiveNumber(first?.quantity, 1);
      const name = typeof first?.name === 'string' ? first.name : null;
      if (name) {
        const extra = items.length - 1;
        return extra > 0 ? `${qty}x ${name} (+${extra} más)` : `${qty}x ${name}`;
      }
    }
    const count = toPositiveNumber(meta.itemsCount ?? meta.totalCount, 0);
    return count > 0 ? `${count} producto${count === 1 ? '' : 's'}` : null;
  }

  if (ev.eventType === 'add_to_cart') {
    const name = typeof meta.name === 'string' ? meta.name : null;
    const qty = toPositiveNumber(meta.quantity, 1);
    return name ? `${qty}x ${name}` : null;
  }

  if (ev.eventType === 'view_content') {
    return typeof meta.name === 'string' ? meta.name : null;
  }

  if (ev.eventType === 'link_click') {
    const slug = typeof meta.slug === 'string' ? meta.slug : null;
    const title = typeof meta.title === 'string' ? meta.title : null;
    if (title) return title;
    if (slug) return `/l/${slug}`;
  }

  return null;
}

interface SessionProfile {
  utmCampaign: string | null;
  utmSource: string | null;
  tag: string | null;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  city: string | null;
  country: string;
  hasVisit: boolean;
  hasViewContent: boolean;
  hasAddToCart: boolean;
  hasCheckout: boolean;
  hasPurchase: boolean;
  orders: number;
  revenue: number;
}

interface PeriodAggregation {
  summary: MetricsSummary;
  daily: DailyMetricPoint[];
  hourly: HourlyMetricPoint[];
  funnel: FunnelStage[];
  topProducts: ProductMetricItem[];
  campaigns: CampaignMetricItem[];
  sources: SourceMetricItem[];
  tags: TagMetricItem[];
  devices: DeviceMetricItem[];
  locations: LocationMetricItem[];
  recentEvents: RecentEventItem[];
}

function aggregateSinglePeriod(
  rows: RawAnalyticsRow[],
  from: string,
  to: string,
  includeDetails: boolean
): PeriodAggregation {
  // Exclude historical internal paths (/admin, /api)
  const cleanRows = rows.filter(ev => !isInternalPath(ev.path));

  // Sort chronologically so session attribution inheritance keeps first touch then enriches missing fields
  const sortedAsc = [...cleanRows].sort((a, b) => {
    const ta = parseUtcTimestamp(a.createdAt) ?? 0;
    const tb = parseUtcTimestamp(b.createdAt) ?? 0;
    if (ta !== tb) return ta - tb;
    return a.id - b.id;
  });

  // Pass 1: Build session profiles & count link clicks
  const sessionProfiles = new Map<string, SessionProfile>();
  let linkClicksClean = 0;
  let linkClicksLegacy = 0;

  const campaignClickMap = new Map<string, { clean: number; legacy: number }>();

  let pageViews = 0;
  let productViews = 0;
  let addToCartCount = 0;
  let checkoutCount = 0;
  let ordersCount = 0;
  let totalRevenue = 0;

  for (const ev of sortedAsc) {
    if (isCleanLinkClick(ev)) {
      linkClicksClean++;
      const campKey = ev.utmCampaign?.trim() || '(Orgánico / Directo)';
      const entry = campaignClickMap.get(campKey) || { clean: 0, legacy: 0 };
      entry.clean++;
      campaignClickMap.set(campKey, entry);
      continue;
    }

    if (isLegacyLinkClick(ev)) {
      linkClicksLegacy++;
      const campKey = ev.utmCampaign?.trim() || '(Orgánico / Directo)';
      const entry = campaignClickMap.get(campKey) || { clean: 0, legacy: 0 };
      entry.legacy++;
      campaignClickMap.set(campKey, entry);
      continue;
    }

    const sid = ev.sessionId?.trim();
    if (!sid) continue;

    let profile = sessionProfiles.get(sid);
    if (!profile) {
      profile = {
        utmCampaign: null,
        utmSource: null,
        tag: null,
        deviceType: normalizeDevice(ev.deviceType),
        city: null,
        country: (ev.country || 'CO').toUpperCase(),
        hasVisit: false,
        hasViewContent: false,
        hasAddToCart: false,
        hasCheckout: false,
        hasPurchase: false,
        orders: 0,
        revenue: 0,
      };
      sessionProfiles.set(sid, profile);
    }

    // Inherit last known non-empty attribution / geo / device info
    if (ev.utmCampaign?.trim()) profile.utmCampaign = ev.utmCampaign.trim();
    if (ev.utmSource?.trim()) profile.utmSource = ev.utmSource.trim();
    if (ev.tag?.trim()) profile.tag = ev.tag.trim();
    if (ev.deviceType) profile.deviceType = normalizeDevice(ev.deviceType);
    if (ev.city?.trim()) profile.city = ev.city.trim();
    if (ev.country?.trim()) profile.country = ev.country.trim().toUpperCase();

    const value = toPositiveNumber(ev.value, 0);

    if (ev.eventType === 'pageview') {
      pageViews++;
      profile.hasVisit = true;
    } else if (ev.eventType === 'view_content') {
      productViews++;
      profile.hasViewContent = true;
    } else if (ev.eventType === 'add_to_cart') {
      addToCartCount++;
      profile.hasAddToCart = true;
    } else if (ev.eventType === 'initiate_checkout') {
      checkoutCount++;
      profile.hasCheckout = true;
    } else if (ev.eventType === 'purchase') {
      ordersCount++;
      totalRevenue += value;
      profile.hasPurchase = true;
      profile.orders++;
      profile.revenue += value;
    }
  }

  // Cumulative monotonic funnel stages per unique session
  let visitSessions = 0;
  let viewContentSessions = 0;
  let addToCartSessions = 0;
  let checkoutSessions = 0;
  let purchaseSessions = 0;

  for (const profile of sessionProfiles.values()) {
    const reachedPurchase = profile.hasPurchase;
    const reachedCheckout = profile.hasCheckout || reachedPurchase;
    const reachedCart = profile.hasAddToCart || reachedCheckout;
    const reachedView = profile.hasViewContent || reachedCart;
    const reachedVisit = profile.hasVisit || reachedView;

    if (reachedVisit) visitSessions++;
    if (reachedView) viewContentSessions++;
    if (reachedCart) addToCartSessions++;
    if (reachedCheckout) checkoutSessions++;
    if (reachedPurchase) purchaseSessions++;
  }

  const uniqueSessions = sessionProfiles.size;
  const avgOrderValue = ordersCount > 0 ? Math.round(totalRevenue / ordersCount) : 0;
  const conversionRate = uniqueSessions > 0 ? clampPct((purchaseSessions / uniqueSessions) * 100) : 0;
  const cartAbandonmentRate =
    addToCartSessions > 0
      ? clampPct(((addToCartSessions - purchaseSessions) / addToCartSessions) * 100)
      : 0;

  const summary: MetricsSummary = {
    revenue: Math.round(totalRevenue),
    orders: ordersCount,
    avgOrderValue,
    conversionRate,
    uniqueSessions,
    pageViews,
    productViews,
    addToCartCount,
    addToCartSessions,
    checkoutCount,
    checkoutSessions,
    purchaseSessions,
    linkClicks: linkClicksClean + linkClicksLegacy,
    linkClicksClean,
    linkClicksLegacy,
    cartAbandonmentRate,
  };

  if (!includeDetails) {
    return {
      summary,
      daily: [],
      hourly: [],
      funnel: [],
      topProducts: [],
      campaigns: [],
      sources: [],
      tags: [],
      devices: [],
      locations: [],
      recentEvents: [],
    };
  }

  // Pass 2: Daily series, hourly peaks, and product rankings (real sessions only)
  const dateList = buildDateRangeList(from, to);
  const dailyMap = new Map<
    string,
    { revenue: number; orders: number; sessions: Set<string>; pageViews: number; productViews: number }
  >();
  for (const d of dateList) {
    dailyMap.set(d, {
      revenue: 0,
      orders: 0,
      sessions: new Set<string>(),
      pageViews: 0,
      productViews: 0,
    });
  }

  const hourlyBuckets = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    sessions: new Set<string>(),
    orders: 0,
    revenue: 0,
  }));

  interface ProductAcc {
    id: string;
    name: string;
    category: string | null;
    views: number;
    viewSessions: Set<string>;
    cartAdds: number;
    cartSessions: Set<string>;
    unitsSold: number;
    orders: number;
    orderSessions: Set<string>;
    revenue: number;
  }

  const productMap = new Map<string, ProductAcc>();
  const ensureProduct = (id: string, name: string, category?: string | null): ProductAcc => {
    let acc = productMap.get(id);
    if (!acc) {
      acc = {
        id,
        name,
        category: category || null,
        views: 0,
        viewSessions: new Set<string>(),
        cartAdds: 0,
        cartSessions: new Set<string>(),
        unitsSold: 0,
        orders: 0,
        orderSessions: new Set<string>(),
        revenue: 0,
      };
      productMap.set(id, acc);
    } else {
      if (!acc.category && category) acc.category = category;
      if (name && acc.name.startsWith('Producto ')) acc.name = name;
    }
    return acc;
  };

  for (const ev of sortedAsc) {
    if (isCleanLinkClick(ev) || isLegacyLinkClick(ev)) continue;
    const sid = ev.sessionId?.trim();
    if (!sid) continue;

    const epoch = parseUtcTimestamp(ev.createdAt);
    if (epoch !== null) {
      const { date, hour } = toColombiaDateParts(epoch);
      const dayBucket = dailyMap.get(date);
      if (dayBucket) {
        dayBucket.sessions.add(sid);
        if (ev.eventType === 'pageview') dayBucket.pageViews++;
        if (ev.eventType === 'view_content') dayBucket.productViews++;
        if (ev.eventType === 'purchase') {
          dayBucket.orders++;
          dayBucket.revenue += toPositiveNumber(ev.value, 0);
        }
      }

      const hourBucket = hourlyBuckets[hour];
      if (hourBucket) {
        hourBucket.sessions.add(sid);
        if (ev.eventType === 'purchase') {
          hourBucket.orders++;
          hourBucket.revenue += toPositiveNumber(ev.value, 0);
        }
      }
    }

    const meta = safeParseMetadata(ev.metadata);
    if (!meta) continue;

    if (ev.eventType === 'view_content') {
      const key = toProductKey(meta.id, meta.name);
      if (key) {
        const category = typeof meta.category === 'string' ? meta.category : null;
        const acc = ensureProduct(key.id, key.name, category);
        acc.views++;
        acc.viewSessions.add(sid);
      }
    } else if (ev.eventType === 'add_to_cart') {
      const key = toProductKey(meta.id, meta.name);
      if (key) {
        const category = typeof meta.category === 'string' ? meta.category : null;
        const qty = Math.max(1, Math.round(toPositiveNumber(meta.quantity, 1)));
        const acc = ensureProduct(key.id, key.name, category);
        acc.cartAdds += qty;
        acc.cartSessions.add(sid);
      }
    } else if (ev.eventType === 'purchase') {
      const items = Array.isArray(meta.items) ? meta.items : [];
      const seenInOrder = new Set<string>();
      for (const rawItem of items) {
        if (!rawItem || typeof rawItem !== 'object') continue;
        const item = rawItem as Record<string, unknown>;
        const key = toProductKey(item.id, item.name);
        if (!key) continue;
        const category = typeof item.category === 'string' ? item.category : null;
        const qty = Math.max(1, Math.round(toPositiveNumber(item.quantity, 1)));
        const price = toPositiveNumber(item.price, 0);
        const acc = ensureProduct(key.id, key.name, category);
        acc.unitsSold += qty;
        acc.revenue += price * qty;
        acc.orderSessions.add(sid);
        if (!seenInOrder.has(key.id)) {
          acc.orders++;
          seenInOrder.add(key.id);
        }
      }
    }
  }

  const daily: DailyMetricPoint[] = dateList.map(date => {
    const b = dailyMap.get(date)!;
    return {
      date,
      revenue: Math.round(b.revenue),
      orders: b.orders,
      sessions: b.sessions.size,
      pageViews: b.pageViews,
      productViews: b.productViews,
    };
  });

  const hourly: HourlyMetricPoint[] = hourlyBuckets.map(h => ({
    hour: h.hour,
    sessions: h.sessions.size,
    orders: h.orders,
    revenue: Math.round(h.revenue),
  }));

  const rawFunnelDefs: Array<{
    id: FunnelStage['id'];
    stage: string;
    sessions: number;
    events: number;
  }> = [
    { id: 'visit', stage: 'Visitas', sessions: visitSessions, events: pageViews },
    { id: 'view_content', stage: 'Vieron producto', sessions: viewContentSessions, events: productViews },
    { id: 'add_to_cart', stage: 'Agregaron al carrito', sessions: addToCartSessions, events: addToCartCount },
    { id: 'initiate_checkout', stage: 'Abrieron checkout', sessions: checkoutSessions, events: checkoutCount },
    { id: 'purchase', stage: 'Pedido WhatsApp', sessions: purchaseSessions, events: ordersCount },
  ];

  const baseSessions = rawFunnelDefs[0].sessions;
  const funnel: FunnelStage[] = rawFunnelDefs.map((step, idx) => {
    const prev = idx > 0 ? rawFunnelDefs[idx - 1].sessions : null;
    const stepRate =
      prev === null ? null : prev > 0 ? clampPct((step.sessions / prev) * 100) : 0;
    const overallRate =
      baseSessions > 0 ? clampPct((step.sessions / baseSessions) * 100) : 0;
    return {
      ...step,
      stepRate,
      overallRate,
    };
  });

  const topProducts: ProductMetricItem[] = Array.from(productMap.values())
    .map(p => {
      const viewSessions = p.viewSessions.size;
      const cartSessions = p.cartSessions.size;
      const orderSessions = p.orderSessions.size;
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        views: p.views,
        viewSessions,
        cartAdds: p.cartAdds,
        cartSessions,
        unitsSold: p.unitsSold,
        orders: p.orders,
        orderSessions,
        revenue: Math.round(p.revenue),
        viewToCartRate: viewSessions > 0 ? clampPct((cartSessions / viewSessions) * 100) : 0,
        cartToOrderRate: cartSessions > 0 ? clampPct((orderSessions / cartSessions) * 100) : 0,
        conversionRate: viewSessions > 0 ? clampPct((orderSessions / viewSessions) * 100) : 0,
      };
    })
    .sort((a, b) => {
      if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold;
      if (b.revenue !== a.revenue) return b.revenue - a.revenue;
      if (b.cartAdds !== a.cartAdds) return b.cartAdds - a.cartAdds;
      return b.views - a.views;
    });

  // Pass 3: Session-attributed campaigns, sources, tags, devices, locations
  const campaignStats = new Map<
    string,
    { sessions: number; purchaseSessions: number; orders: number; revenue: number }
  >();
  const sourceStats = new Map<
    string,
    { sessions: number; purchaseSessions: number; orders: number; revenue: number }
  >();
  const tagStats = new Map<
    string,
    { sessions: number; purchaseSessions: number; orders: number; revenue: number }
  >();
  const deviceStats = new Map<
    'mobile' | 'desktop' | 'tablet',
    { sessions: number; orders: number; revenue: number }
  >([
    ['mobile', { sessions: 0, orders: 0, revenue: 0 }],
    ['desktop', { sessions: 0, orders: 0, revenue: 0 }],
    ['tablet', { sessions: 0, orders: 0, revenue: 0 }],
  ]);
  const locationStats = new Map<
    string,
    { city: string | null; country: string; sessions: number; orders: number }
  >();

  for (const profile of sessionProfiles.values()) {
    const campKey = profile.utmCampaign || '(Orgánico / Directo)';
    const c = campaignStats.get(campKey) || {
      sessions: 0,
      purchaseSessions: 0,
      orders: 0,
      revenue: 0,
    };
    c.sessions++;
    if (profile.hasPurchase) c.purchaseSessions++;
    c.orders += profile.orders;
    c.revenue += profile.revenue;
    campaignStats.set(campKey, c);

    const srcKey = profile.utmSource || '(Directo)';
    const s = sourceStats.get(srcKey) || {
      sessions: 0,
      purchaseSessions: 0,
      orders: 0,
      revenue: 0,
    };
    s.sessions++;
    if (profile.hasPurchase) s.purchaseSessions++;
    s.orders += profile.orders;
    s.revenue += profile.revenue;
    sourceStats.set(srcKey, s);

    if (profile.tag) {
      const t = tagStats.get(profile.tag) || {
        sessions: 0,
        purchaseSessions: 0,
        orders: 0,
        revenue: 0,
      };
      t.sessions++;
      if (profile.hasPurchase) t.purchaseSessions++;
      t.orders += profile.orders;
      t.revenue += profile.revenue;
      tagStats.set(profile.tag, t);
    }

    const d = deviceStats.get(profile.deviceType)!;
    d.sessions++;
    d.orders += profile.orders;
    d.revenue += profile.revenue;

    const locLabel = formatLocationLabel(profile.city, profile.country);
    const l = locationStats.get(locLabel) || {
      city: profile.city,
      country: profile.country,
      sessions: 0,
      orders: 0,
    };
    l.sessions++;
    l.orders += profile.orders;
    locationStats.set(locLabel, l);
  }

  // Merge campaigns that only have link clicks (no landed sessions yet)
  const allCampaignKeys = new Set<string>([
    ...campaignStats.keys(),
    ...campaignClickMap.keys(),
  ]);

  const campaigns: CampaignMetricItem[] = Array.from(allCampaignKeys)
    .map(campaign => {
      const st = campaignStats.get(campaign) || {
        sessions: 0,
        purchaseSessions: 0,
        orders: 0,
        revenue: 0,
      };
      const clicks = campaignClickMap.get(campaign) || { clean: 0, legacy: 0 };
      return {
        campaign,
        sessions: st.sessions,
        orders: st.orders,
        revenue: Math.round(st.revenue),
        conversionRate:
          st.sessions > 0 ? clampPct((st.purchaseSessions / st.sessions) * 100) : 0,
        linkClicks: clicks.clean + clicks.legacy,
        linkClicksClean: clicks.clean,
        linkClicksLegacy: clicks.legacy,
      };
    })
    .sort((a, b) => {
      if (b.revenue !== a.revenue) return b.revenue - a.revenue;
      if (b.orders !== a.orders) return b.orders - a.orders;
      if (b.sessions !== a.sessions) return b.sessions - a.sessions;
      return b.linkClicks - a.linkClicks;
    });

  const sources: SourceMetricItem[] = Array.from(sourceStats.entries())
    .map(([source, st]) => ({
      source,
      sessions: st.sessions,
      orders: st.orders,
      revenue: Math.round(st.revenue),
      conversionRate:
        st.sessions > 0 ? clampPct((st.purchaseSessions / st.sessions) * 100) : 0,
    }))
    .sort((a, b) => {
      if (b.revenue !== a.revenue) return b.revenue - a.revenue;
      if (b.orders !== a.orders) return b.orders - a.orders;
      return b.sessions - a.sessions;
    });

  const tags: TagMetricItem[] = Array.from(tagStats.entries())
    .map(([tag, st]) => ({
      tag,
      sessions: st.sessions,
      orders: st.orders,
      revenue: Math.round(st.revenue),
      conversionRate:
        st.sessions > 0 ? clampPct((st.purchaseSessions / st.sessions) * 100) : 0,
    }))
    .sort((a, b) => {
      if (b.revenue !== a.revenue) return b.revenue - a.revenue;
      if (b.orders !== a.orders) return b.orders - a.orders;
      return b.sessions - a.sessions;
    });

  const devices: DeviceMetricItem[] = (['mobile', 'desktop', 'tablet'] as const)
    .map(device => {
      const st = deviceStats.get(device)!;
      return {
        device,
        sessions: st.sessions,
        orders: st.orders,
        revenue: Math.round(st.revenue),
        percentage: uniqueSessions > 0 ? roundPct((st.sessions / uniqueSessions) * 100) : 0,
      };
    })
    .filter(d => d.sessions > 0 || d.device !== 'tablet')
    .sort((a, b) => b.sessions - a.sessions);

  const locations: LocationMetricItem[] = Array.from(locationStats.entries())
    .map(([label, st]) => ({
      label,
      city: st.city,
      country: st.country,
      sessions: st.sessions,
      orders: st.orders,
    }))
    .sort((a, b) => {
      if (b.sessions !== a.sessions) return b.sessions - a.sessions;
      return b.orders - a.orders;
    })
    .slice(0, 10);

  const recentEvents: RecentEventItem[] = [...sortedAsc]
    .reverse()
    .slice(0, MAX_RECENT_EVENTS)
    .map(ev => {
      const meta = safeParseMetadata(ev.metadata);
      const legacy = isLegacyLinkClick(ev);
      const mappedType = legacy ? 'link_click_legacy' : ev.eventType;
      return {
        id: ev.id,
        eventType: mappedType,
        path: ev.path,
        utmSource: ev.utmSource?.trim() || null,
        utmCampaign: ev.utmCampaign?.trim() || null,
        tag: ev.tag?.trim() || null,
        deviceType: ev.deviceType || null,
        city: ev.city?.trim() || null,
        country: ev.country?.trim() || null,
        value: Math.round(toPositiveNumber(ev.value, 0)),
        productSummary: buildProductSummary(ev, meta),
        createdAt: ev.createdAt,
      };
    });

  return {
    summary,
    daily,
    hourly,
    funnel,
    topProducts,
    campaigns,
    sources,
    tags,
    devices,
    locations,
    recentEvents,
  };
}

export function aggregateMetricsResponse(
  currentRows: RawAnalyticsRow[],
  previousRows: RawAnalyticsRow[],
  period: MetricsPeriod,
  truncated: boolean
): MetricsResponse {
  const current = aggregateSinglePeriod(currentRows, period.from, period.to, true);
  const previous = aggregateSinglePeriod(previousRows, period.prevFrom, period.prevTo, false);

  const previousSummary: PreviousMetricsSummary = {
    revenue: previous.summary.revenue,
    orders: previous.summary.orders,
    avgOrderValue: previous.summary.avgOrderValue,
    conversionRate: previous.summary.conversionRate,
    uniqueSessions: previous.summary.uniqueSessions,
    productViews: previous.summary.productViews,
    linkClicks: previous.summary.linkClicks,
    linkClicksClean: previous.summary.linkClicksClean,
    linkClicksLegacy: previous.summary.linkClicksLegacy,
  };

  return {
    period,
    truncated,
    summary: current.summary,
    previousSummary,
    daily: current.daily,
    hourly: current.hourly,
    funnel: current.funnel,
    topProducts: current.topProducts,
    campaigns: current.campaigns,
    sources: current.sources,
    tags: current.tags,
    devices: current.devices,
    locations: current.locations,
    recentEvents: current.recentEvents,
  };
}

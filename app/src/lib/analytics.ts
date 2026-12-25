// First-party Analytics & Campaign Attribution Engine
// Strictly dispatches events to Cloudflare D1 via /api/metrics/track (no local event storage).

import { isInternalPath } from './analyticsShared';

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  tag?: string;
  ref?: string;
}

interface StoredAttribution {
  data: AttributionData;
  savedAt: number;
}

export type AnalyticsEventType =
  | 'pageview'
  | 'view_content'
  | 'add_to_cart'
  | 'initiate_checkout'
  | 'purchase';

export interface AnalyticsEventPayload {
  session_id: string;
  event_type: AnalyticsEventType;
  path: string;
  referrer: string;
  value?: number;
  metadata?: Record<string, unknown>;
  attribution: AttributionData;
  timestamp: string;
}

const STORAGE_SESSION_KEY = 'tc_session_id';
const STORAGE_ATTRIBUTION_KEY = 'tc_attribution';
const STORAGE_DEDUPE_PREFIX = 'tc_dedupe_';
const ATTRIBUTION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// In-memory fallback dedupe map when sessionStorage is unavailable
const memoryDedupeMap = new Map<string, number>();

/**
 * Generates a unique UUID or pseudo-UUID for the current browser session.
 */
function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'server_session';
  try {
    let sid = sessionStorage.getItem(STORAGE_SESSION_KEY);
    if (!sid || sid.startsWith('link_')) {
      sid =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : 's_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
      sessionStorage.setItem(STORAGE_SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return 'fallback_' + Date.now().toString(36);
  }
}

function readStoredAttribution(storage: Storage): AttributionData | null {
  const raw = storage.getItem(STORAGE_ATTRIBUTION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredAttribution | AttributionData;
    if (parsed && typeof parsed === 'object' && 'data' in parsed && 'savedAt' in parsed) {
      const wrapped = parsed as StoredAttribution;
      if (Date.now() - wrapped.savedAt > ATTRIBUTION_TTL_MS) {
        storage.removeItem(STORAGE_ATTRIBUTION_KEY);
        return null;
      }
      return wrapped.data;
    }
    return parsed as AttributionData;
  } catch {
    return null;
  }
}

/**
 * Extracts and persists campaign attribution parameters from current URL query.
 */
export function captureAttribution(): AttributionData {
  if (typeof window === 'undefined') return {};

  try {
    const params = new URLSearchParams(window.location.search);
    const incoming: AttributionData = {};

    const utmSource = params.get('utm_source');
    const utmMedium = params.get('utm_medium');
    const utmCampaign = params.get('utm_campaign');
    const utmContent = params.get('utm_content');
    const utmTerm = params.get('utm_term');
    const tag = params.get('tag') || params.get('etiqueta');
    const ref = params.get('ref');

    if (utmSource) incoming.utm_source = utmSource;
    if (utmMedium) incoming.utm_medium = utmMedium;
    if (utmCampaign) incoming.utm_campaign = utmCampaign;
    if (utmContent) incoming.utm_content = utmContent;
    if (utmTerm) incoming.utm_term = utmTerm;
    if (tag) incoming.tag = tag;
    if (ref) incoming.ref = ref;

    if (Object.keys(incoming).length > 0) {
      const wrapped: StoredAttribution = { data: incoming, savedAt: Date.now() };
      const serialized = JSON.stringify(wrapped);
      sessionStorage.setItem(STORAGE_ATTRIBUTION_KEY, serialized);
      localStorage.setItem(STORAGE_ATTRIBUTION_KEY, serialized);
      return incoming;
    }

    const fromSession = readStoredAttribution(sessionStorage);
    if (fromSession) return fromSession;

    const fromLocal = readStoredAttribution(localStorage);
    if (fromLocal) {
      sessionStorage.setItem(
        STORAGE_ATTRIBUTION_KEY,
        JSON.stringify({ data: fromLocal, savedAt: Date.now() })
      );
      return fromLocal;
    }
  } catch (e) {
    console.debug('[Analytics] Failed to parse attribution:', e);
  }

  return {};
}

export function getAttribution(): AttributionData {
  return captureAttribution();
}

/**
 * Returns true if an event with `key` has NOT fired inside `windowMs`.
 * Marks it as fired immediately when returning true.
 */
function shouldPassDedupe(key: string, windowMs: number): boolean {
  const now = Date.now();
  const storageKey = `${STORAGE_DEDUPE_PREFIX}${key}`;

  try {
    const raw = sessionStorage.getItem(storageKey);
    if (raw) {
      const lastTs = Number(raw);
      if (Number.isFinite(lastTs) && now - lastTs < windowMs) {
        return false;
      }
    }
    sessionStorage.setItem(storageKey, String(now));
    return true;
  } catch {
    const lastTs = memoryDedupeMap.get(key);
    if (lastTs !== undefined && now - lastTs < windowMs) {
      return false;
    }
    memoryDedupeMap.set(key, now);
    return true;
  }
}

export interface TrackEventOptions {
  value?: number;
  metadata?: Record<string, unknown>;
  path?: string;
  dedupeKey?: string;
  dedupeWindowMs?: number;
  preferBeacon?: boolean;
}

/**
 * Dispatches an event strictly to the Cloudflare Functions D1 ingestion endpoint.
 */
export function trackEvent(
  eventType: AnalyticsEventType,
  options: TrackEventOptions = {}
): void {
  if (typeof window === 'undefined') return;

  const currentPath = options.path || window.location.pathname;
  if (isInternalPath(currentPath)) {
    return;
  }

  if (options.dedupeKey && options.dedupeWindowMs && options.dedupeWindowMs > 0) {
    if (!shouldPassDedupe(`${eventType}:${options.dedupeKey}`, options.dedupeWindowMs)) {
      return;
    }
  }

  const attribution = getAttribution();
  const sessionId = getOrCreateSessionId();

  const payload: AnalyticsEventPayload = {
    session_id: sessionId,
    event_type: eventType,
    path: currentPath,
    referrer: document.referrer || '',
    value: typeof options.value === 'number' && Number.isFinite(options.value) ? options.value : 0,
    metadata: options.metadata,
    attribution,
    timestamp: new Date().toISOString(),
  };

  try {
    const serialized = JSON.stringify(payload);
    if (
      options.preferBeacon &&
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      const blob = new Blob([serialized], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/metrics/track', blob);
      if (queued) return;
    }

    fetch('/api/metrics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: serialized,
      keepalive: true,
    }).catch(err => {
      if (import.meta.env.DEV) {
        console.debug('[Analytics] Track dispatch failed (D1 required):', err);
      }
    });
  } catch (e) {
    console.debug('[Analytics] Dispatch error:', e);
  }
}

/**
 * Helper to track page navigation (skips /admin and deduplicates quick duplicate triggers).
 */
export function trackAnalyticsPageView(path?: string): void {
  const target = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  trackEvent('pageview', {
    path: target,
    dedupeKey: target,
    dedupeWindowMs: 2000,
  });
}

/**
 * Helper to track eCommerce funnel actions.
 */
export function trackEcommerceEvent(
  eventType: 'view_content' | 'add_to_cart' | 'initiate_checkout' | 'purchase',
  value: number = 0,
  metadata?: Record<string, unknown>,
  options?: { dedupeKey?: string; dedupeWindowMs?: number; preferBeacon?: boolean }
): void {
  trackEvent(eventType, {
    value,
    metadata,
    dedupeKey: options?.dedupeKey,
    dedupeWindowMs: options?.dedupeWindowMs,
    preferBeacon: options?.preferBeacon,
  });
}

// Meta Pixel (Browser) & Meta Conversions API (Server-Side via Cloudflare Pages Function)
// Hybrid tracking with automated deduplication using eventID.

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) | undefined;
    _fbq?: unknown;
  }
}

export interface PixelProductPayload {
  id: string | number;
  name: string;
  price: number;
  category?: string;
  quantity?: number;
}

let isInitialized = false;
let isScriptInjected = false;

const PIXEL_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';

function injectMetaPixelScript(): void {
  if (isScriptInjected || typeof document === 'undefined') return;
  isScriptInjected = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = PIXEL_SCRIPT_URL;
  const firstScript = document.getElementsByTagName('script')[0];
  if (firstScript?.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    document.head.appendChild(script);
  }
}

function scheduleMetaPixelScriptLoad(): void {
  if (typeof window === 'undefined' || isScriptInjected) return;

  let fallbackTimer: number | undefined;
  const interactionEvents: Array<keyof WindowEventMap> = [
    'pointerdown',
    'keydown',
    'touchstart',
    'scroll',
  ];

  const trigger = () => {
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
    }
    interactionEvents.forEach((evt) => window.removeEventListener(evt, trigger));
    injectMetaPixelScript();
  };

  interactionEvents.forEach((evt) => {
    window.addEventListener(evt, trigger, { once: true, passive: true });
  });

  const scheduleIdle = () => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(trigger, { timeout: 2500 });
    } else {
      fallbackTimer = window.setTimeout(trigger, 2500);
    }
  };

  if (document.readyState === 'complete') {
    scheduleIdle();
  } else {
    window.addEventListener('load', scheduleIdle, { once: true });
  }
}

// Meta Conversions API (CAPI) is currently deactivated.
// Set VITE_ENABLE_CAPI="true" in environment variables if required in the future.
const IS_CAPI_ENABLED = import.meta.env.VITE_ENABLE_CAPI === 'true';

/**
 * Generate a unique UUIDv4 event ID for deduplication between Pixel and CAPI.
 */
export function generateEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'evt_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

/**
 * Helper to normalize and sanitize monetary values for Meta Pixel and CAPI.
 * Formats as a clean float with 2 decimals (e.g., 36000.00).
 * Supports VITE_PIXEL_VALUE_DIVISOR if an Ad Account enforces cents offset.
 */
export function sanitizePixelValue(rawAmount: number): number {
  if (typeof rawAmount !== 'number' || isNaN(rawAmount) || rawAmount < 0) {
    return 0;
  }
  const divisor = Number(import.meta.env.VITE_PIXEL_VALUE_DIVISOR) || 1;
  const normalized = rawAmount / divisor;
  return Number(normalized.toFixed(2));
}

/**
 * Helper to safely get the fbq function if attached to window.
 */
function getFbq(): ((...args: unknown[]) => void) | null {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    return window.fbq;
  }
  return null;
}

/**
 * Helper to read browser cookies (_fbp, _fbc).
 */
function getClientCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(^|;\\s*)' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[2]) : undefined;
}

/**
 * Sends event asynchronously to Cloudflare Pages Function (/api/capi) for Server-Side CAPI.
 */
async function sendToCapi(
  eventName: string,
  eventId: string,
  customData?: Record<string, unknown>
): Promise<void> {
  if (!IS_CAPI_ENABLED || typeof window === 'undefined') return;

  try {
    const payload = {
      event_name: eventName,
      event_id: eventId,
      event_source_url: window.location.href,
      user_data: {
        fbp: getClientCookie('_fbp'),
        fbc: getClientCookie('_fbc'),
      },
      custom_data: customData,
    };

    // Non-blocking fetch to Cloudflare Pages Function
    fetch('/api/capi', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }).catch(err => {
      if (import.meta.env.DEV) {
        console.debug('[Meta CAPI] Server-side dispatch error (ignored in client):', err);
      }
    });
  } catch (e) {
    if (import.meta.env.DEV) {
      console.debug('[Meta CAPI] Execution error:', e);
    }
  }
}

/**
 * Initializes the Meta Pixel script asynchronously and configures the Pixel ID.
 */
export const initMetaPixel = (pixelId?: string): void => {
  if (typeof window === 'undefined') return;
  if (isInitialized || getFbq()) return;

  const id = pixelId || import.meta.env.VITE_META_PIXEL_ID;
  if (!id) {
    if (import.meta.env.DEV) {
      console.info('[Meta Pixel] No VITE_META_PIXEL_ID provided. Skipping initialization.');
    }
    return;
  }

  // Create lightweight fbq command queue synchronously so early events are never lost,
  // while deferring the 270KB external script download until idle or first interaction.
  /* eslint-disable */
  (function (f: any) {
    if (f.fbq) return;
    const n: any = (f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
  })(window);
  /* eslint-enable */

  const fbq = getFbq();
  if (fbq) {
    // Disable automatic event and metadata scraping to prevent DOM price text confusion
    fbq('set', 'autoConfig', false, id);
    fbq('init', id);
    isInitialized = true;
    scheduleMetaPixelScriptLoad();
    if (import.meta.env.DEV) {
      console.info(`[Meta Pixel] Queued init with ID: ${id} (deferred script load)`);
    }
  }
};

/**
 * Tracks virtual page transitions in Single Page Applications (Hybrid: Browser + CAPI).
 */
export const trackPageView = (): void => {
  if (typeof window === 'undefined') return;
  const eventId = generateEventId();

  const fbq = getFbq();
  if (fbq) {
    fbq('track', 'PageView', {}, { eventID: eventId });
  } else if (import.meta.env.DEV) {
    console.debug('[Meta Pixel] PageView tracked (eventID:', eventId, ')');
  }

  sendToCapi('PageView', eventId);
};

/**
 * Tracks viewing product details (Hybrid: Browser + CAPI).
 */
export const trackViewContent = (product: PixelProductPayload): void => {
  if (typeof window === 'undefined') return;
  const eventId = generateEventId();
  const sanitizedValue = sanitizePixelValue(product.price);

  const customData = {
    content_name: product.name,
    content_category: product.category || 'Bebidas',
    content_ids: [String(product.id)],
    content_type: 'product',
    value: sanitizedValue,
    currency: 'COP',
  };

  const fbq = getFbq();
  if (fbq) {
    fbq('track', 'ViewContent', customData, { eventID: eventId });
  } else if (import.meta.env.DEV) {
    console.debug('[Meta Pixel] ViewContent:', customData, '(eventID:', eventId, ')');
  }

  sendToCapi('ViewContent', eventId, customData);
};

/**
 * Tracks adding a product to the cart (Hybrid: Browser + CAPI).
 */
export const trackAddToCart = (product: PixelProductPayload, quantity: number = 1): void => {
  if (typeof window === 'undefined') return;
  const eventId = generateEventId();
  const subtotal = sanitizePixelValue(product.price * quantity);
  const itemPrice = sanitizePixelValue(product.price);

  const customData = {
    content_name: product.name,
    content_category: product.category || 'Bebidas',
    content_ids: [String(product.id)],
    content_type: 'product',
    contents: [
      {
        id: String(product.id),
        quantity,
        item_price: itemPrice,
      },
    ],
    value: subtotal,
    currency: 'COP',
  };

  const fbq = getFbq();
  if (fbq) {
    fbq('track', 'AddToCart', customData, { eventID: eventId });
  } else if (import.meta.env.DEV) {
    console.debug('[Meta Pixel] AddToCart:', customData, '(eventID:', eventId, ')');
  }

  sendToCapi('AddToCart', eventId, customData);
};

/**
 * Tracks reviewing the cart or opening the checkout drawer (Hybrid: Browser + CAPI).
 */
export const trackInitiateCheckout = (
  items: PixelProductPayload[],
  totalAmount: number,
  totalCount: number
): void => {
  if (typeof window === 'undefined' || items.length === 0) return;
  const eventId = generateEventId();
  const sanitizedTotal = sanitizePixelValue(totalAmount);

  const customData = {
    content_ids: items.map(item => String(item.id)),
    content_type: 'product',
    contents: items.map(item => ({
      id: String(item.id),
      quantity: item.quantity || 1,
      item_price: sanitizePixelValue(item.price),
    })),
    num_items: totalCount,
    value: sanitizedTotal,
    currency: 'COP',
  };

  const fbq = getFbq();
  if (fbq) {
    fbq('track', 'InitiateCheckout', customData, { eventID: eventId });
  } else if (import.meta.env.DEV) {
    console.debug('[Meta Pixel] InitiateCheckout:', customData, '(eventID:', eventId, ')');
  }

  sendToCapi('InitiateCheckout', eventId, customData);
};

/**
 * Tracks a completed purchase / order dispatch (Hybrid: Browser + CAPI).
 */
export const trackPurchase = (
  items: PixelProductPayload[],
  totalAmount: number,
  totalCount: number
): void => {
  if (typeof window === 'undefined' || items.length === 0) return;
  const eventId = generateEventId();
  const sanitizedTotal = sanitizePixelValue(totalAmount);

  const customData = {
    content_ids: items.map(item => String(item.id)),
    content_type: 'product',
    contents: items.map(item => ({
      id: String(item.id),
      quantity: item.quantity || 1,
      item_price: sanitizePixelValue(item.price),
    })),
    num_items: totalCount,
    value: sanitizedTotal,
    currency: 'COP',
  };

  const fbq = getFbq();
  if (fbq) {
    fbq('track', 'Purchase', customData, { eventID: eventId });
  } else if (import.meta.env.DEV) {
    console.debug('[Meta Pixel] Purchase:', customData, '(eventID:', eventId, ')');
  }

  sendToCapi('Purchase', eventId, customData);
};

/**
 * Tracks lead conversion towards WhatsApp order closure (Hybrid: Browser + CAPI).
 */
export const trackWhatsAppLead = (
  totalAmount: number,
  itemsCount: number,
  details?: string
): void => {
  if (typeof window === 'undefined') return;
  const eventIdContact = generateEventId();
  const eventIdLead = generateEventId();
  const sanitizedTotal = sanitizePixelValue(totalAmount);

  const customData = {
    content_name: details || 'Pedido WhatsApp Tradicional Coffee',
    num_items: itemsCount,
    value: sanitizedTotal,
    currency: 'COP',
  };

  const fbq = getFbq();
  if (fbq) {
    fbq('track', 'Contact', customData, { eventID: eventIdContact });
    fbq('track', 'Lead', customData, { eventID: eventIdLead });
  } else if (import.meta.env.DEV) {
    console.debug('[Meta Pixel] Contact & Lead:', customData, '(eventID:', eventIdLead, ')');
  }

  sendToCapi('Contact', eventIdContact, customData);
  sendToCapi('Lead', eventIdLead, customData);
};

/**
 * Tracks the complete conversion when placing an order via WhatsApp.
 * Dispatches Purchase (for Sales campaigns), Lead and Contact (for Lead campaigns).
 */
export const trackOrderConversion = (
  items: PixelProductPayload[],
  totalAmount: number,
  totalCount: number,
  details?: string
): void => {
  trackPurchase(items, totalAmount, totalCount);
  trackWhatsAppLead(totalAmount, totalCount, details);
};


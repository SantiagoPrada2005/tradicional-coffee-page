import { createDb } from '../../../src/db';
import { analyticsEvents } from '../../../src/db/schema';
import {
  detectDeviceType,
  formatSqliteUtc,
  isAllowedEventType,
  isBotUserAgent,
  isInternalPath,
  sanitizeMoneyValue,
  sanitizePath,
  sanitizeString,
} from '../../../src/lib/analyticsShared';

interface Env {
  DB?: unknown;
}

interface IngestPayload {
  session_id?: unknown;
  event_type?: unknown;
  path?: unknown;
  referrer?: unknown;
  value?: unknown;
  metadata?: unknown;
  attribution?: {
    utm_source?: unknown;
    utm_medium?: unknown;
    utm_campaign?: unknown;
    utm_content?: unknown;
    utm_term?: unknown;
    tag?: unknown;
    ref?: unknown;
  };
}

const MAX_METADATA_BYTES = 4096;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const onRequestPost = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;

  if (!env.DB) {
    return jsonResponse(
      { success: false, error: 'Cloudflare D1 is not bound to this environment.' },
      503
    );
  }

  let body: IngestPayload;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ success: false, error: 'Invalid JSON payload' }, 400);
  }

  const eventType = sanitizeString(body.event_type, 64);
  const sessionId = sanitizeString(body.session_id, 128);

  if (!eventType || !sessionId) {
    return jsonResponse(
      { success: false, error: 'Missing required event_type or session_id' },
      400
    );
  }

  if (!isAllowedEventType(eventType)) {
    return jsonResponse(
      { success: false, error: `Unsupported event_type: ${eventType}` },
      400
    );
  }

  const path = sanitizePath(body.path);
  if (isInternalPath(path)) {
    return jsonResponse({ success: true, ignored: 'internal_path' }, 200);
  }

  const userAgent = request.headers.get('user-agent') || '';
  if (isBotUserAgent(userAgent)) {
    return jsonResponse({ success: true, ignored: 'bot' }, 200);
  }

  let metadataSerialized: string | null = null;
  if (body.metadata !== undefined && body.metadata !== null) {
    if (typeof body.metadata !== 'object' || Array.isArray(body.metadata)) {
      return jsonResponse({ success: false, error: 'metadata must be a JSON object' }, 400);
    }
    try {
      const serialized = JSON.stringify(body.metadata);
      if (serialized.length > MAX_METADATA_BYTES) {
        return jsonResponse({ success: false, error: 'metadata exceeds size limit' }, 400);
      }
      metadataSerialized = serialized;
    } catch {
      return jsonResponse({ success: false, error: 'Invalid metadata JSON' }, 400);
    }
  }

  const country = sanitizeString(request.headers.get('cf-ipcountry'), 8);
  const city = sanitizeString(request.headers.get('cf-ipcity'), 120);
  const deviceType = detectDeviceType(userAgent);
  const attr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};

  try {
    const db = createDb(env.DB);
    await db.insert(analyticsEvents).values({
      sessionId,
      eventType,
      path,
      referrer: sanitizeString(body.referrer, 512),
      utmSource: sanitizeString(attr.utm_source, 128),
      utmMedium: sanitizeString(attr.utm_medium, 128),
      utmCampaign: sanitizeString(attr.utm_campaign, 128),
      utmContent: sanitizeString(attr.utm_content, 128),
      utmTerm: sanitizeString(attr.utm_term, 128),
      tag: sanitizeString(attr.tag, 128) || sanitizeString(attr.ref, 128),
      deviceType,
      country,
      city,
      value: sanitizeMoneyValue(body.value),
      metadata: metadataSerialized,
      createdAt: formatSqliteUtc(new Date()),
    });

    return jsonResponse({ success: true }, 200);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Database error';
    return jsonResponse({ success: false, error: message }, 500);
  }
};

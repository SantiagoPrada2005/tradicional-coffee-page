import { createDb } from '../../src/db';
import { campaignLinks, analyticsEvents } from '../../src/db/schema';
import { eq, sql } from 'drizzle-orm';
import {
  detectDeviceType,
  formatSqliteUtc,
  isBotUserAgent,
  sanitizeString,
} from '../../src/lib/analyticsShared';

interface Env {
  DB?: unknown;
}

function makeClickId(): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `click_${raw}`;
}

export const onRequestGet = async (context: {
  request: Request;
  env: Env;
  params: { slug: string };
  waitUntil?: (promise: Promise<unknown>) => void;
}): Promise<Response> => {
  const { request, env, params } = context;
  const slug = params.slug?.toLowerCase();

  if (!slug || !env.DB) {
    return Response.redirect(new URL('/', request.url).toString(), 302);
  }

  try {
    const db = createDb(env.DB);
    const [link] = await db
      .select()
      .from(campaignLinks)
      .where(eq(campaignLinks.slug, slug))
      .limit(1);

    if (!link) {
      return Response.redirect(new URL('/', request.url).toString(), 302);
    }

    const userAgent = request.headers.get('user-agent') || '';
    const isBot = isBotUserAgent(userAgent);
    const purposeHeader = (
      request.headers.get('purpose') ||
      request.headers.get('sec-purpose') ||
      ''
    ).toLowerCase();
    const isPrefetch = purposeHeader.includes('prefetch');

    // Only count real non-bot, non-prefetch redirects in both clicks_count and link_click events
    if (!isBot && !isPrefetch) {
      try {
        await db
          .update(campaignLinks)
          .set({ clicksCount: sql`clicks_count + 1` })
          .where(eq(campaignLinks.id, link.id));

        await db.insert(analyticsEvents).values({
          sessionId: makeClickId(),
          eventType: 'link_click',
          path: link.targetPath,
          referrer: sanitizeString(request.headers.get('referer'), 512),
          utmSource: link.utmSource,
          utmMedium: link.utmMedium,
          utmCampaign: link.utmCampaign,
          utmContent: link.utmContent,
          utmTerm: link.utmTerm,
          tag: link.tag,
          deviceType: detectDeviceType(userAgent),
          country: sanitizeString(request.headers.get('cf-ipcountry'), 8),
          city: sanitizeString(request.headers.get('cf-ipcity'), 120),
          value: 0,
          metadata: JSON.stringify({ slug: link.slug, title: link.title }),
          createdAt: formatSqliteUtc(new Date()),
        });
      } catch (err) {
        console.debug('[Link Redirect] Counter error:', err);
      }
    }

    // Build target destination URL with UTM params
    const destUrl = new URL(link.targetPath, request.url);
    destUrl.searchParams.set('utm_source', link.utmSource);
    destUrl.searchParams.set('utm_medium', link.utmMedium);
    destUrl.searchParams.set('utm_campaign', link.utmCampaign);
    if (link.utmContent) destUrl.searchParams.set('utm_content', link.utmContent);
    if (link.utmTerm) destUrl.searchParams.set('utm_term', link.utmTerm);
    if (link.tag) destUrl.searchParams.set('tag', link.tag);

    return Response.redirect(destUrl.toString(), 302);
  } catch {
    return Response.redirect(new URL('/', request.url).toString(), 302);
  }
};

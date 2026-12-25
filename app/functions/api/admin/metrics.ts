import { createDb } from '../../../src/db';
import { analyticsEvents } from '../../../src/db/schema';
import { and, desc, gte, lt } from 'drizzle-orm';
import {
  aggregateMetricsResponse,
  resolveMetricsPeriod,
} from '../../../src/lib/metricsAggregator';

interface Env {
  DB?: unknown;
}

const MAX_ROWS_PER_PERIOD = 25000;

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export const onRequestGet = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;

  if (!env.DB) {
    return jsonResponse(
      { error: 'Cloudflare D1 is not bound to this environment.' },
      503
    );
  }

  const url = new URL(request.url);
  const resolved = resolveMetricsPeriod({
    range: url.searchParams.get('range'),
    from: url.searchParams.get('from'),
    to: url.searchParams.get('to'),
  });

  if (!resolved.ok) {
    return jsonResponse({ error: resolved.error }, 400);
  }

  const {
    period,
    currentStartUtc,
    currentEndUtcExclusive,
    prevStartUtc,
    prevEndUtcExclusive,
  } = resolved.value;

  try {
    const db = createDb(env.DB);

    const [currentRows, previousRows] = await Promise.all([
      db
        .select()
        .from(analyticsEvents)
        .where(
          and(
            gte(analyticsEvents.createdAt, currentStartUtc),
            lt(analyticsEvents.createdAt, currentEndUtcExclusive)
          )
        )
        .orderBy(desc(analyticsEvents.createdAt))
        .limit(MAX_ROWS_PER_PERIOD),
      db
        .select()
        .from(analyticsEvents)
        .where(
          and(
            gte(analyticsEvents.createdAt, prevStartUtc),
            lt(analyticsEvents.createdAt, prevEndUtcExclusive)
          )
        )
        .orderBy(desc(analyticsEvents.createdAt))
        .limit(MAX_ROWS_PER_PERIOD),
    ]);

    const truncated =
      currentRows.length >= MAX_ROWS_PER_PERIOD ||
      previousRows.length >= MAX_ROWS_PER_PERIOD;

    const payload = aggregateMetricsResponse(
      currentRows,
      previousRows,
      period,
      truncated
    );

    return jsonResponse(payload, 200);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return jsonResponse(
      { error: 'Failed to query analytics from D1', details: message },
      500
    );
  }
};

import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type StatsRow = {
  online: number;
  total: number;
  wahs: number;
  mine: number;
};

let schemaReady: Promise<void> | null = null;

function ensureSchema() {
  schemaReady ??= env.DB.batch([
    env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS visitors (
        visitor_id TEXT PRIMARY KEY NOT NULL,
        first_seen INTEGER NOT NULL DEFAULT (unixepoch()),
        last_seen INTEGER NOT NULL DEFAULT (unixepoch()),
        wah_count INTEGER NOT NULL DEFAULT 0
      )
    `),
    env.DB.prepare(`
      CREATE INDEX IF NOT EXISTS idx_visitors_last_seen
      ON visitors(last_seen)
    `),
    env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS site_totals (
        id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
        wah_count INTEGER NOT NULL DEFAULT 0
      )
    `),
  ]).then(() => undefined);
  return schemaReady;
}

async function readStats(visitorId = ""): Promise<StatsRow> {
  const row = await env.DB.prepare(`
    SELECT
      COUNT(*) AS total,
      COALESCE(SUM(CASE WHEN last_seen >= unixepoch() - 35 THEN 1 ELSE 0 END), 0) AS online,
      COALESCE((SELECT wah_count FROM site_totals WHERE id = 1), 0) AS wahs,
      COALESCE((SELECT wah_count FROM visitors WHERE visitor_id = ?1), 0) AS mine
    FROM visitors
  `).bind(visitorId).first<StatsRow>();

  return {
    online: Number(row?.online ?? 0),
    total: Number(row?.total ?? 0),
    wahs: Number(row?.wahs ?? 0),
    mine: Number(row?.mine ?? 0),
  };
}

function json(stats: StatsRow, status = 200) {
  return NextResponse.json(stats, {
    status,
    headers: {
      "cache-control": "no-store, max-age=0",
      "x-content-type-options": "nosniff",
    },
  });
}

export async function GET() {
  await ensureSchema();
  return json(await readStats());
}

export async function POST(request: Request) {
  await ensureSchema();

  let visitorId = "";
  let wahs = 0;
  try {
    const body = (await request.json()) as {
      visitorId?: unknown;
      wahs?: unknown;
    };
    visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
    wahs = Number.isFinite(body.wahs)
      ? Math.min(500, Math.max(0, Math.trunc(Number(body.wahs))))
      : 0;
  } catch {
    return json({ online: 0, total: 0, wahs: 0, mine: 0 }, 400);
  }

  if (!/^[0-9a-f-]{36}$/i.test(visitorId)) {
    return json({ online: 0, total: 0, wahs: 0, mine: 0 }, 400);
  }

  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO visitors (visitor_id, first_seen, last_seen, wah_count)
      VALUES (?1, unixepoch(), unixepoch(), ?2)
      ON CONFLICT(visitor_id) DO UPDATE SET
        last_seen = unixepoch(),
        wah_count = wah_count + excluded.wah_count
    `).bind(visitorId, wahs),
    env.DB.prepare(`
      INSERT INTO site_totals (id, wah_count)
      VALUES (1, ?1)
      ON CONFLICT(id) DO UPDATE SET wah_count = wah_count + excluded.wah_count
    `).bind(wahs),
  ]);

  return json(await readStats(visitorId));
}

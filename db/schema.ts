import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const visitors = sqliteTable(
  "visitors",
  {
    visitorId: text("visitor_id").primaryKey(),
    firstSeen: integer("first_seen").notNull().default(sql`(unixepoch())`),
    lastSeen: integer("last_seen").notNull().default(sql`(unixepoch())`),
    wahCount: integer("wah_count").notNull().default(0),
  },
  (table) => [index("idx_visitors_last_seen").on(table.lastSeen)],
);

export const siteTotals = sqliteTable("site_totals", {
  id: integer("id").primaryKey(),
  wahCount: integer("wah_count").notNull().default(0),
});

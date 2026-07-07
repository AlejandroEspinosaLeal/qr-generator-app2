import {
  mysqlTable,
  serial,
  varchar,
  text,
  timestamp,
  int,
  json,
} from "drizzle-orm/mysql-core";

export const qrCodes = mysqlTable("qr_codes", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  targetUrl: text("target_url").notNull(),
  description: text("description"),
  fgColor: varchar("fg_color", { length: 7 }).notNull().default("#000000"),
  bgColor: varchar("bg_color", { length: 7 }).notNull().default("#FFFFFF"),
  size: int("size").notNull().default(256),
  scanCount: int("scan_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const scans = mysqlTable("scans", {
  id: serial("id").primaryKey(),
  qrId: int("qr_id").notNull(),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  referrer: text("referrer"),
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type QrCode = typeof qrCodes.$inferSelect;
export type NewQrCode = typeof qrCodes.$inferInsert;
export type Scan = typeof scans.$inferSelect;
export type NewScan = typeof scans.$inferInsert;

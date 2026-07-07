import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { qrCodes, scans } from "@db/schema";
import { eq, desc, sql } from "drizzle-orm";
import QRCode from "qrcode";

function generateSlug(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const qrRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(qrCodes).orderBy(desc(qrCodes.createdAt));
  }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const results = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.id, input.id))
        .limit(1);
      return results[0] ?? null;
    }),

  getBySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const results = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.slug, input.slug))
        .limit(1);
      return results[0] ?? null;
    }),

  create: publicQuery
    .input(
      z.object({
        name: z.string().min(1).max(255),
        targetUrl: z.string().url(),
        description: z.string().optional(),
        fgColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        bgColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        size: z.number().min(128).max(1024).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      let slug = generateSlug();
      
      // Ensure unique slug
      let existing = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.slug, slug))
        .limit(1);
      while (existing.length > 0) {
        slug = generateSlug();
        existing = await db
          .select()
          .from(qrCodes)
          .where(eq(qrCodes.slug, slug))
          .limit(1);
      }

      const result = await db.insert(qrCodes).values({
        slug,
        name: input.name,
        targetUrl: input.targetUrl,
        description: input.description,
        fgColor: input.fgColor ?? "#000000",
        bgColor: input.bgColor ?? "#FFFFFF",
        size: input.size ?? 256,
      });

      const id = Number(result[0].insertId);
      const created = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.id, id))
        .limit(1);

      return created[0];
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        targetUrl: z.string().url().optional(),
        description: z.string().optional(),
        fgColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        bgColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        size: z.number().min(128).max(1024).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updates } = input;

      await db
        .update(qrCodes)
        .set(updates)
        .where(eq(qrCodes.id, id));

      const updated = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.id, id))
        .limit(1);

      return updated[0];
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      // Delete related scans first
      await db.delete(scans).where(eq(scans.qrId, input.id));
      // Delete QR code
      await db.delete(qrCodes).where(eq(qrCodes.id, input.id));
      return { success: true };
    }),

  generateImage: publicQuery
    .input(
      z.object({
        slug: z.string(),
        fgColor: z.string().optional(),
        bgColor: z.string().optional(),
        size: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      const redirectUrl = `${process.env.VITE_APP_URL ?? "http://localhost:3000"}/r/${input.slug}`;
      const dataUrl = await QRCode.toDataURL(redirectUrl, {
        color: {
          dark: input.fgColor ?? "#000000",
          light: input.bgColor ?? "#FFFFFF",
        },
        width: input.size ?? 256,
        margin: 2,
        errorCorrectionLevel: "H",
      });
      return { dataUrl, redirectUrl };
    }),

  stats: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const qr = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.id, input.id))
        .limit(1);

      if (!qr[0]) return null;

      const recentScans = await db
        .select()
        .from(scans)
        .where(eq(scans.qrId, input.id))
        .orderBy(desc(scans.createdAt))
        .limit(100);

      // Daily scans for chart
      const dailyScans = await db
        .select({
          date: sql<string>`DATE(${scans.createdAt})`,
          count: sql<number>`COUNT(*)`,
        })
        .from(scans)
        .where(eq(scans.qrId, input.id))
        .groupBy(sql`DATE(${scans.createdAt})`)
        .orderBy(sql`DATE(${scans.createdAt})`);

      return {
        qr: qr[0],
        recentScans,
        dailyScans,
      };
    }),
});

import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { scans, qrCodes } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const scanRouter = createRouter({
  record: publicQuery
    .input(
      z.object({
        qrId: z.number(),
        ipAddress: z.string().optional(),
        userAgent: z.string().optional(),
        referrer: z.string().optional(),
        country: z.string().optional(),
        city: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      
      // Insert scan record
      await db.insert(scans).values({
        qrId: input.qrId,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
        referrer: input.referrer,
        country: input.country,
        city: input.city,
      });

      // Update scan count
      const existing = await db
        .select()
        .from(qrCodes)
        .where(eq(qrCodes.id, input.qrId))
        .limit(1);

      if (existing[0]) {
        await db
          .update(qrCodes)
          .set({ scanCount: (existing[0].scanCount ?? 0) + 1 })
          .where(eq(qrCodes.id, input.qrId));
      }

      return { success: true };
    }),

  listByQrId: publicQuery
    .input(z.object({ qrId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select()
        .from(scans)
        .where(eq(scans.qrId, input.qrId))
        .orderBy(desc(scans.createdAt));
    }),
});

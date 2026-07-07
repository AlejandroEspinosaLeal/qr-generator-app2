import { relations } from "drizzle-orm";
import { qrCodes, scans } from "./schema";

export const qrCodesRelations = relations(qrCodes, ({ many }) => ({
  scans: many(scans),
}));

export const scansRelations = relations(scans, ({ one }) => ({
  qrCode: one(qrCodes, {
    fields: [scans.qrId],
    references: [qrCodes.id],
  }),
}));

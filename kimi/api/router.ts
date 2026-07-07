import { createRouter, publicQuery } from "./middleware";
import { qrRouter } from "./routers/qr";
import { scanRouter } from "./routers/scan";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  qr: qrRouter,
  scan: scanRouter,
});

export type AppRouter = typeof appRouter;

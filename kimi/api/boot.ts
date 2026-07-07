import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { getDb } from "./queries/connection";
import { qrCodes, scans } from "@db/schema";
import { eq } from "drizzle-orm";
import { env } from "./lib/env";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));

// Redirect route for QR codes - must be before tRPC
app.get("/r/:slug", async (c) => {
  const slug = c.req.param("slug");
  const db = getDb();

  const results = await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.slug, slug))
    .limit(1);

  const qr = results[0];
  if (!qr) {
    return c.json({ error: "QR code not found" }, 404);
  }

  // Record scan
  try {
    const ip = c.req.header("x-forwarded-for") || 
               c.req.header("x-real-ip") || 
               "unknown";
    const userAgent = c.req.header("user-agent") || "";
    const referrer = c.req.header("referer") || "";

    await db.insert(scans).values({
      qrId: qr.id,
      ipAddress: ip,
      userAgent,
      referrer,
    });

    // Update scan count
    await db
      .update(qrCodes)
      .set({ scanCount: (qr.scanCount ?? 0) + 1 })
      .where(eq(qrCodes.id, qr.id));
  } catch {
    // Silently fail on scan recording
  }

  return c.redirect(qr.targetUrl, 302);
});

// tRPC endpoint
app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

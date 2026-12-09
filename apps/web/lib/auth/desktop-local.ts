import "server-only";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { db } from "@/lib/db/client";
import { user } from "@/lib/db/schema";

export function desktopLocalSignIn() {
  return {
    id: "desktop-local",
    endpoints: {
      desktopLocalSession: createAuthEndpoint(
        "/desktop-local-session",
        { method: "POST" },
        async (ctx) => {
          const key = process.env.OVERTCHAT_DESKTOP_BOOTSTRAP;
          const header = ctx.headers?.get("x-overtchat-desktop-bootstrap") ?? "";
          if (process.env.OVERTCHAT_DESKTOP_LOCAL !== "1" || !key || header.length !== key.length ||
              Buffer.byteLength(header) !== Buffer.byteLength(key) ||
              !timingSafeEqual(Buffer.from(header), Buffer.from(key))) {
            throw new APIError("NOT_FOUND");
          }
          const accounts = db.transaction((tx) => {
            const existing = tx.select().from(user).limit(2).all();
            if (existing.length) return existing;
            return tx.insert(user).values({
              id: randomUUID(),
              name: "Feri",
              email: "feri@overtchat.local",
              emailVerified: true,
              role: "admin",
            }).returning().all();
          }, { behavior: "immediate" });
          if (accounts.length !== 1 || accounts[0].role !== "admin" || accounts[0].banned) {
            throw new APIError("CONFLICT", { message: "Expected exactly one active administrator." });
          }
          const owner = accounts[0];
          const session = await ctx.context.internalAdapter.createSession(owner.id);
          if (!session) throw new APIError("INTERNAL_SERVER_ERROR");
          await setSessionCookie(ctx, { session, user: owner });
          return ctx.json({ ready: true });
        }
      ),
    },
  };
}

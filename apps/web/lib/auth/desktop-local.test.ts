import { afterAll, beforeAll, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const origin = "http://127.0.0.1:14718";
const bootstrap = "synthetic-bootstrap-for-local-test";
vi.stubEnv("DATABASE_URL", ":memory:");
vi.stubEnv("BETTER_AUTH_URL", origin);
vi.stubEnv("BETTER_AUTH_SECRET", "synthetic-auth-secret-for-local-test");
vi.stubEnv("OVERTCHAT_DESKTOP_LOCAL", "1");
vi.stubEnv("OVERTCHAT_DESKTOP_BOOTSTRAP", bootstrap);

let auth: (typeof import("./server"))["auth"];
let db: (typeof import("@/lib/db/client"))["db"];
beforeAll(async () => {
  db = (await import("@/lib/db/client")).db;
  (await import("@/lib/db/migrate")).runMigrations();
  auth = (await import("./server")).auth;
});
afterAll(() => {
  db?.$client.close();
  vi.unstubAllEnvs();
});

function sessionRequest(key?: string) {
  return auth.handler(new Request(`${origin}/api/auth/desktop-local-session`, {
    method: "POST",
    headers: key ? { "x-overtchat-desktop-bootstrap": key } : {},
  }));
}

it("signs in the existing desktop owner only with the bootstrap credential", async () => {
  const insert = db.$client.prepare("INSERT INTO user (id, name, email, role) VALUES (?, ?, ?, ?)");
  insert.run("saved-owner", "Owner", "owner@example.test", "admin");
  expect((await sessionRequest()).status).toBe(404);
  expect((await sessionRequest("synthetic-bootstrap-for-fake-test")).status).toBe(404);
  const response = await sessionRequest(bootstrap);
  expect(response.status).toBe(200);
  const token = response.headers.get("set-auth-token");
  expect(token).toBeTruthy();
  const session = await auth.handler(new Request(`${origin}/api/auth/get-session`, {
    headers: { Authorization: `Bearer ${token}` },
  }));
  expect((await session.json()).user.id).toBe("saved-owner");
  insert.run("other", "Other", "other@example.test", "user");
  expect((await sessionRequest(bootstrap)).status).toBe(409);
});

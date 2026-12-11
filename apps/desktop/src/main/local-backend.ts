import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { setServer, setSessionToken } from "./settings";

const resources = () => path.join(process.resourcesPath, "overtchat-local");
const port = 14718;
const origin = `http://127.0.0.1:${port}`;
let backend: ChildProcess | undefined;

export function hasLocalBackend(): boolean {
  return process.platform === "darwin" && existsSync(path.join(resources(), "apps/web/server.js"));
}

export async function startLocalBackend(userData: string): Promise<void> {
  const bundle = resources();
  const database = path.join(userData, "local-data", "chat.db");

  const node = path.join(bundle, "runtime", "bin", "node");
  const bootstrap = randomBytes(32).toString("base64url");
  // The child exits on EOF even if Electron is terminated without a quit event.
  const child = spawn(node, ["-e", "process.stdin.resume(); process.stdin.on('end', () => process.exit()); require('./apps/web/server.js')"], {
    cwd: bundle,
    stdio: ["pipe", "ignore", "inherit"],
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
      DATABASE_URL: database,
      MIGRATIONS_FOLDER: path.join(bundle, "apps/web/drizzle"),
      BETTER_AUTH_URL: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString("base64url"),
      OVERTCHAT_DESKTOP_LOCAL: "1",
      OVERTCHAT_DESKTOP_BOOTSTRAP: bootstrap,
      FERI_LOCAL_AI_TOKEN_FILE: path.join(os.homedir(), ".local/share/overtchat/local-ai/token"),
      FERI_MAC_TOOLS_TOKEN_FILE: path.join(os.homedir(), ".local/share/overtchat/mac-tools/token"),
    },
  });
  backend = child;
  let launchError: Error | undefined;
  child.once("error", (error) => { launchError = error; });
  child.stdin?.on("error", () => {});
  try {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (launchError) throw launchError;
      if (child.exitCode !== null || child.signalCode !== null) throw new Error("Der lokale Server wurde beendet.");
      const ready = await fetch(`${origin}/api/ping`, { signal: AbortSignal.timeout(1000) }).catch(() => null);
      if (ready?.ok) {
        const response = await fetch(`${origin}/api/auth/desktop-local-session`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-overtchat-desktop-bootstrap": bootstrap },
          body: "{}",
          signal: AbortSignal.timeout(5000),
          redirect: "error",
        });
        const token = response.headers.get("set-auth-token");
        if (!response.ok || !token) throw new Error(`Lokale Anmeldung fehlgeschlagen (HTTP ${response.status}).`);
        setServer(origin, origin);
        setSessionToken(token);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error("Der lokale Server ist nicht bereit.");
  } catch (error) {
    stopLocalBackend();
    throw error;
  }
}

export function stopLocalBackend(): void {
  backend?.stdin?.end();
  backend = undefined;
}

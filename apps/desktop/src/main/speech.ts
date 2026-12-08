// OvertChat Feri: the local Mac services – speech (Phonon + Parakeet) and the
// Mac tools MCP server – run only while the desktop app is open. They are
// launchd jobs in ~/Library/LaunchAgents; the app loads them on start and
// unloads them on quit, which frees their memory.
import { execFile, execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const AGENTS = path.join(os.homedir(), "Library", "LaunchAgents");
const PREFIXES = ["com.overtchat.speech.", "de.agmaz.overtchatferi.mactools", "de.agmaz.overtchatferi.localai"];

function speechJobs(): { label: string; plist: string }[] {
  if (process.platform !== "darwin" || !existsSync(AGENTS)) return [];
  return readdirSync(AGENTS)
    .filter((name) => PREFIXES.some((prefix) => name.startsWith(prefix)) && name.endsWith(".plist"))
    .map((name) => ({ label: name.slice(0, -".plist".length), plist: path.join(AGENTS, name) }));
}

const domain = () => `gui/${process.getuid?.() ?? 501}`;

export function startSpeechService(): void {
  for (const job of speechJobs()) {
    // bootstrap fails harmlessly when the job is already loaded.
    execFile("launchctl", ["bootstrap", domain(), job.plist], () => {
      execFile("launchctl", ["kickstart", `${domain()}/${job.label}`], () => {});
    });
  }
}

export function stopSpeechService(): void {
  for (const job of speechJobs()) {
    try {
      execFileSync("launchctl", ["bootout", `${domain()}/${job.label}`], { stdio: "ignore", timeout: 5000 });
    } catch {
      // Not loaded: nothing to stop.
    }
  }
}

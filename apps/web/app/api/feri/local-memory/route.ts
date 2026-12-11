import { execFile } from "node:child_process";
import net from "node:net";
import os from "node:os";
import { promisify } from "node:util";
import { requireFeriAdmin } from "@/lib/feri/auth";

const execFileAsync = promisify(execFile);
const LOCAL_RUNTIME_PORTS = [5096, 5097, 5098] as const;

function isPortOpen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    const done = (open: boolean) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(150);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

function parseVmStatMetric(output: string, label: string): number {
  const match = output.match(new RegExp(`${label}:\\s+(\\d+)\\.`));
  return match ? Number(match[1]) : 0;
}

async function readMemoryUsage(): Promise<{
  percent: number;
  usedGb: number;
  totalGb: number;
}> {
  const totalBytes = os.totalmem();
  let usedBytes = totalBytes - os.freemem();

  if (process.platform === "darwin") {
    try {
      const { stdout } = await execFileAsync("/usr/bin/vm_stat", [], {
        timeout: 1500,
      });
      const pageMatch = stdout.match(/page size of (\d+) bytes/);
      const pageSize = pageMatch ? Number(pageMatch[1]) : 16384;
      const anonymous = parseVmStatMetric(stdout, "Anonymous pages");
      const purgeable = parseVmStatMetric(stdout, "Pages purgeable");
      const wired = parseVmStatMetric(stdout, "Pages wired down");
      const compressed = parseVmStatMetric(
        stdout,
        "Pages occupied by compressor",
      );
      const macUsed = Math.max(0, anonymous - purgeable + wired + compressed) * pageSize;
      if (macUsed > 0) usedBytes = macUsed;
    } catch {
      // Fallback to os.totalmem() - os.freemem()
    }
  }

  const ratio = totalBytes > 0 ? usedBytes / totalBytes : 0;
  return {
    percent: Math.min(100, Math.max(0, Math.round(ratio * 100))),
    usedGb: Math.round((usedBytes / 1024 ** 3) * 10) / 10,
    totalGb: Math.round((totalBytes / 1024 ** 3) * 10) / 10,
  };
}

export async function GET(req: Request) {
  const guard = await requireFeriAdmin(req);
  if ("error" in guard) return guard.error;

  const openStates = await Promise.all(LOCAL_RUNTIME_PORTS.map(isPortOpen));
  const active = openStates.some(Boolean);
  const memory = await readMemoryUsage();
  return Response.json({ active, ...memory });
}

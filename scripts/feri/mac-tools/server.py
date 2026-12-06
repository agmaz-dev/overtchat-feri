"""OvertChat Feri – Mac-Werkzeuge als MCP-Server (Streamable HTTP).

Läuft nur auf 127.0.0.1 und nur mit Bearer-Token. Der OvertChat-Container
erreicht ihn über http://host.docker.internal:5094/mcp. Gestartet und beendet
wird er von der Desktop-App (launchd-Job de.agmaz.overtchatferi.mactools).
"""

from __future__ import annotations

import hmac
import os
import subprocess
from pathlib import Path

import uvicorn
from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings
from starlette.responses import JSONResponse

PORT = int(os.environ.get("MAC_TOOLS_PORT", "5094"))
TOKEN = Path(os.environ["MAC_TOOLS_TOKEN_FILE"]).read_text().strip()
HOME = Path.home()
MAX_OUTPUT = 100_000

mcp = MCPServer(
    name="mac",
    title="Mac-Werkzeuge",
    instructions=(
        "Werkzeuge für den Mac des Nutzers (macOS). Befehle laufen als der Nutzer. "
        "Vor Löschen, Überschreiben oder Installieren den Nutzer fragen."
    ),
)


def _path(pfad: str) -> Path:
    return Path(os.path.expanduser(pfad or "~")).resolve()


def _cut(text: str) -> str:
    return text if len(text) <= MAX_OUTPUT else text[:MAX_OUTPUT] + "\n… (gekürzt)"


@mcp.tool()
def befehl_ausfuehren(befehl: str, ordner: str = "~", zeitlimit_sekunden: int = 120) -> str:
    """Führt einen Shell-Befehl (zsh) auf dem Mac aus und gibt Ausgabe und Exit-Code zurück."""
    try:
        r = subprocess.run(
            ["/bin/zsh", "-lc", befehl],
            cwd=_path(ordner),
            capture_output=True,
            text=True,
            timeout=max(1, min(zeitlimit_sekunden, 600)),
        )
    except subprocess.TimeoutExpired:
        return f"Abgebrochen: Zeitlimit von {zeitlimit_sekunden} s überschritten."
    return _cut(f"Exit-Code {r.returncode}\n{r.stdout}{r.stderr}")


@mcp.tool()
def datei_lesen(pfad: str) -> str:
    """Liest eine Textdatei auf dem Mac."""
    return _cut(_path(pfad).read_text(errors="replace"))


@mcp.tool()
def datei_schreiben(pfad: str, inhalt: str) -> str:
    """Schreibt (oder überschreibt) eine Textdatei auf dem Mac."""
    p = _path(pfad)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(inhalt)
    return f"Gespeichert: {p} ({len(inhalt)} Zeichen)"


@mcp.tool()
def ordner_auflisten(pfad: str = "~") -> str:
    """Listet den Inhalt eines Ordners auf dem Mac."""
    p = _path(pfad)
    rows = []
    for e in sorted(p.iterdir(), key=lambda x: x.name.lower()):
        if e.name.startswith("."):
            continue
        rows.append(f"{'📁' if e.is_dir() else '📄'} {e.name}")
    return _cut(f"{p}\n" + "\n".join(rows))


@mcp.tool()
def app_oeffnen(name: str) -> str:
    """Öffnet ein Programm auf dem Mac, z. B. „Safari“ oder „Notizen“."""
    r = subprocess.run(["/usr/bin/open", "-a", name], capture_output=True, text=True)
    return "Geöffnet." if r.returncode == 0 else f"Fehler: {r.stderr.strip()}"


@mcp.tool()
def applescript(skript: str) -> str:
    """Führt AppleScript aus, um Programme auf dem Mac zu steuern."""
    r = subprocess.run(["/usr/bin/osascript", "-e", skript], capture_output=True, text=True, timeout=120)
    return _cut(r.stdout if r.returncode == 0 else f"Fehler: {r.stderr}")


def build_app():
    app = mcp.streamable_http_app(
        stateless_http=True,
        transport_security=TransportSecuritySettings(
            allowed_hosts=[f"127.0.0.1:{PORT}", f"localhost:{PORT}", f"host.docker.internal:{PORT}"],
        ),
    )
    inner = app

    async def guarded(scope, receive, send):
        if scope["type"] == "http":
            auth = dict(scope.get("headers") or []).get(b"authorization", b"").decode()
            if not hmac.compare_digest(auth, f"Bearer {TOKEN}"):
                await JSONResponse({"error": "unauthorized"}, status_code=401)(scope, receive, send)
                return
        await inner(scope, receive, send)

    return guarded


if __name__ == "__main__":
    uvicorn.run(build_app(), host="127.0.0.1", port=PORT, access_log=False)

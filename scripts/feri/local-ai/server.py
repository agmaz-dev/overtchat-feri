#!/usr/bin/env python3
"""OvertChat Feri – Lokale KI (Mac).

Ein kleiner Dienst auf dem Mac (nur 127.0.0.1) für:
  * lokale Modelle: Hugging Face herunterladen (MLX oder GGUF), auflisten, löschen
  * Chat mit lokalen Modellen: OpenAI-kompatibler Endpunkt (/v1/...), leitet an
    mlx_lm.server (MLX) bzw. llama-server (GGUF) weiter und startet sie bei Bedarf
  * Feintuning: LoRA mit mlx-lm, automatisches Aufhören am besten Prüfwert,
    Pause/Stoppen, danach Zusammenfügen zu einem kompletten Modell

Die Web-App (im Docker-Container) erreicht ihn über host.docker.internal.
Steuer-Endpunkte (/api/...) brauchen das Bearer-Token aus LOCAL_AI_TOKEN_FILE;
der Chat-Endpunkt (/v1/...) ebenfalls, damit nur OvertChat ihn nutzt.
"""

from __future__ import annotations

import http.client
import glob
import json
import math
import os
import random
import re
import shutil
import signal
import socket
import subprocess
import sys
import threading
import time
import uuid
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

HOST = "127.0.0.1"
PORT = int(os.environ.get("LOCAL_AI_PORT", "5095"))
HOME = Path.home()
BASE = Path(os.environ.get("LOCAL_AI_MODELS_DIR", str(HOME / "KI-Modelle")))
MODELS_DIR = BASE / "Modelle"
TUNED_DIR = BASE / "Angepasst"
STATE_DIR = HOME / ".local/share/overtchat/local-ai"
JOBS_DIR = STATE_DIR / "training"
PY = sys.executable
MLX_PORT = 5096
LLAMA_PORT = 5097
VLM_PORT = 5098
TOKEN_FILE = os.environ.get("LOCAL_AI_TOKEN_FILE", str(STATE_DIR / "token"))

for d in (MODELS_DIR, TUNED_DIR, JOBS_DIR):
    d.mkdir(parents=True, exist_ok=True)


def token() -> str:
    try:
        return Path(TOKEN_FILE).read_text().strip()
    except OSError:
        return ""


def log(*args):
    print(datetime.now().strftime("%H:%M:%S"), *args, flush=True)


# --------------------------------------------------------------------------- System

_system_cache: dict | None = None


def system_info() -> dict:
    global _system_cache
    if _system_cache:
        return _system_cache
    chip = subprocess.run(["sysctl", "-n", "machdep.cpu.brand_string"], capture_output=True, text=True).stdout.strip()
    mem = int(subprocess.run(["sysctl", "-n", "hw.memsize"], capture_output=True, text=True).stdout.strip() or 0)
    name = "Mac"
    try:
        out = subprocess.run(["system_profiler", "SPHardwareDataType"], capture_output=True, text=True, timeout=15).stdout
        m = re.search(r"Model Name:\s*(.+)", out)
        if m:
            name = m.group(1).strip()
    except Exception:
        pass
    gb = round(mem / 1024**3)
    _system_cache = {
        "device": f"{name} · {chip}" if chip else name,
        "memoryGb": gb,
        "aiMemoryGb": round(gb * 0.75),
        "llamaCpp": bool(shutil.which("llama-server")),
    }
    return _system_cache


def dir_size(path: Path) -> int:
    total = 0
    if path.is_file():
        return path.stat().st_size
    for root, _dirs, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(root, f))
            except OSError:
                pass
    return total


# --------------------------------------------------------------------------- Modelle

def safe_name(repo: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "__", repo)


def read_meta(folder: Path) -> dict:
    try:
        return json.loads((folder / "feri-model.json").read_text())
    except Exception:
        return {}


def list_models() -> list[dict]:
    out = []
    for folder in sorted(MODELS_DIR.iterdir()) if MODELS_DIR.exists() else []:
        if not folder.is_dir() or folder.name.startswith("."):
            continue
        meta = read_meta(folder)
        if meta.get("downloading"):
            continue
        ggufs = sorted(folder.rglob("*.gguf"))
        fmt = "gguf" if ggufs else "mlx"
        path = str(ggufs[0]) if ggufs else str(folder)
        out.append({
            "id": meta.get("repo", folder.name),
            "name": meta.get("name") or folder.name.split("__")[-1],
            "path": path,
            "format": fmt,
            "sizeBytes": dir_size(folder),
            "capabilities": meta.get("capabilities", ""),
        })
    return out


def list_tuned() -> list[dict]:
    out = []
    for folder in sorted(TUNED_DIR.iterdir()) if TUNED_DIR.exists() else []:
        if not folder.is_dir():
            continue
        info = read_meta(folder)
        if not info:
            continue
        out.append({**info, "path": str(folder), "sizeBytes": dir_size(folder)})
    out.sort(key=lambda x: x.get("created", ""), reverse=True)
    return out


# --------------------------------------------------------------------------- Downloads

downloads: dict[str, dict] = {}
dl_lock = threading.Lock()


def start_download(repo: str, fmt: str, name: str, capabilities: str, quant: str, token: str | None = None) -> dict:
    job_id = uuid.uuid4().hex[:10]
    target = MODELS_DIR / safe_name(repo)
    job = {"id": job_id, "repo": repo, "name": name, "format": fmt, "status": "starting",
           "done": 0, "total": 0, "error": None, "path": str(target)}
    with dl_lock:
        downloads[job_id] = job

    def run():
        try:
            from huggingface_hub import HfApi, snapshot_download
            hf_token = token or os.environ.get("HF_TOKEN") or None
            api = HfApi(token=hf_token)
            info = api.model_info(repo, files_metadata=True)
            patterns = None
            files = [s for s in (info.siblings or [])]
            if fmt == "gguf":
                ggufs = [s for s in files if s.rfilename.endswith(".gguf")]
                chosen = [s for s in ggufs if quant.lower() in s.rfilename.lower()] or ggufs[:1]
                if not chosen:
                    raise RuntimeError("Keine GGUF-Datei im Modell gefunden.")
                patterns = [chosen[0].rfilename]
                files = chosen[:1]
            job["total"] = sum((s.size or 0) for s in files)
            target.mkdir(parents=True, exist_ok=True)
            (target / "feri-model.json").write_text(json.dumps({
                "repo": repo, "name": name, "format": fmt, "capabilities": capabilities, "downloading": True}))
            job["status"] = "downloading"
            stop = threading.Event()

            def watch():
                while not stop.is_set():
                    job["done"] = dir_size(target)
                    time.sleep(1)

            threading.Thread(target=watch, daemon=True).start()
            snapshot_download(repo, local_dir=str(target), allow_patterns=patterns, token=hf_token)
            stop.set()
            (target / "feri-model.json").write_text(json.dumps({
                "repo": repo, "name": name, "format": fmt, "capabilities": capabilities}))
            job["done"] = job["total"] or dir_size(target)
            job["status"] = "done"
            log("Download fertig", repo)
        except Exception as e:  # noqa: BLE001
            job["status"] = "error"
            name_of_error = type(e).__name__
            if name_of_error == "GatedRepoError":
                job["error"] = ("Dieses Modell ist freigabepflichtig: Auf huggingface.co/" + repo +
                                " anmelden, die Bedingungen akzeptieren und in Werkzeuge den Hugging-Face-Token eintragen.")
            elif name_of_error in ("RepositoryNotFoundError", "HfHubHTTPError") and "401" in str(e):
                job["error"] = "Hugging Face verlangt eine Anmeldung: In Werkzeuge den Hugging-Face-Token eintragen."
            else:
                job["error"] = str(e)[:400]
            log("Download-Fehler", repo, name_of_error)

    threading.Thread(target=run, daemon=True).start()
    return job


# --------------------------------------------------------------------------- Laufzeiten (Chat)

runtime_lock = threading.Lock()
runtimes: dict[str, dict] = {}  # "mlx" | "llama" -> {proc, model}


def port_open(port: int) -> bool:
    with socket.socket() as s:
        s.settimeout(0.3)
        return s.connect_ex(("127.0.0.1", port)) == 0


def wait_port(port: int, seconds: float) -> bool:
    end = time.time() + seconds
    while time.time() < end:
        if port_open(port):
            return True
        time.sleep(0.5)
    return False


def is_vision_model(model: str) -> bool:
    """MLX models with a vision part (config.json has vision_config) understand images."""
    try:
        config = json.loads((Path(model) / "config.json").read_text())
    except Exception:
        return False
    return "vision_config" in config


def ensure_runtime(model: str) -> tuple[int, str]:
    """Start the right server for the model path and return (port, model name for it)."""
    is_gguf = model.endswith(".gguf")
    kind = "llama" if is_gguf else ("vlm" if is_vision_model(model) else "mlx")
    port = {"llama": LLAMA_PORT, "vlm": VLM_PORT, "mlx": MLX_PORT}[kind]
    with runtime_lock:
        rt = runtimes.get(kind)
        if rt and rt["proc"].poll() is None and (kind == "mlx" or rt["model"] == model):
            return port, model
        if rt and rt["proc"].poll() is None:
            rt["proc"].terminate()
            try:
                rt["proc"].wait(10)
            except subprocess.TimeoutExpired:
                rt["proc"].kill()
        logf = open(STATE_DIR / f"{kind}.log", "ab")
        if kind == "llama":
            exe = shutil.which("llama-server")
            if not exe:
                raise RuntimeError("Für GGUF-Modelle fehlt llama.cpp (brew install llama.cpp).")
            cmd = [exe, "-m", model, "--host", "127.0.0.1", "--port", str(port), "--jinja", "-c", "32768", "-ngl", "999"]
        elif kind == "vlm":
            # Image models: mlx-vlm understands pictures in chat messages.
            cmd = [PY, "-m", "mlx_vlm.server", "--host", "127.0.0.1", "--port", str(port), "--model", model]
        else:
            cmd = [PY, "-m", "mlx_lm", "server", "--host", "127.0.0.1", "--port", str(port), "--model", model]
        log("Starte", " ".join(cmd))
        proc = subprocess.Popen(cmd, stdout=logf, stderr=subprocess.STDOUT)
        runtimes[kind] = {"proc": proc, "model": model}
    if not wait_port(port, 300):
        raise RuntimeError("Das Modell konnte nicht gestartet werden (siehe local-ai Protokoll).")
    if kind == "vlm" and not wait_vlm_ready(port, 300):
        raise RuntimeError("Das Bildmodell wird noch geladen, bitte gleich nochmal versuchen.")
    return port, model


def wait_vlm_ready(port: int, seconds: float) -> bool:
    """mlx-vlm opens its port before the model is loaded; /health says when it is ready."""
    end = time.time() + seconds
    while time.time() < end:
        try:
            conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
            conn.request("GET", "/health")
            data = json.loads(conn.getresponse().read() or b"{}")
            if data.get("model_ready"):
                return True
        except Exception:
            pass
        time.sleep(0.5)
    return False


def chat_once(model: str, prompt: str, max_tokens: int = 400) -> str:
    port, name = ensure_runtime(model)
    body = json.dumps({"model": name, "messages": [{"role": "user", "content": prompt}],
                       "max_tokens": max_tokens, "temperature": 0.3, "stream": False})
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=600)
    conn.request("POST", "/v1/chat/completions", body, {"Content-Type": "application/json"})
    data = json.loads(conn.getresponse().read() or b"{}")
    try:
        return data["choices"][0]["message"]["content"].strip()
    except Exception:
        return json.dumps(data)[:400]


# --------------------------------------------------------------------------- Feintuning

STRENGTH = {
    "l": {"epochs": 1, "layers": 8, "rank": 8, "lr": 1e-5},
    "m": {"epochs": 3, "layers": 16, "rank": 8, "lr": 1e-5},
    "s": {"epochs": 5, "layers": -1, "rank": 16, "lr": 2e-5},
}


def chunk_text(text: str, size: int = 1500) -> list[str]:
    parts, buf = [], ""
    for para in re.split(r"\n\s*\n", text):
        para = para.strip()
        if not para:
            continue
        if len(buf) + len(para) > size and buf:
            parts.append(buf)
            buf = ""
        buf = (buf + "\n\n" + para).strip()
    if buf:
        parts.append(buf)
    return parts


def parse_file(name: str, raw: bytes) -> tuple[list[dict], list[str]]:
    """Return (chat examples, text chunks)."""
    chats, texts = [], []
    lower = name.lower()
    if lower.endswith(".jsonl") or lower.endswith(".json"):
        lines = raw.decode("utf-8", "replace").splitlines()
        if lower.endswith(".json"):
            try:
                data = json.loads(raw)
                lines = [json.dumps(x) for x in (data if isinstance(data, list) else [data])]
            except Exception:
                pass
        for line in lines:
            line = line.strip()
            if not line:
                continue
            try:
                ex = json.loads(line)
            except Exception:
                continue
            if isinstance(ex, dict) and isinstance(ex.get("messages"), list):
                chats.append({"messages": ex["messages"]})
            elif isinstance(ex, dict):
                q = ex.get("prompt") or ex.get("question") or ex.get("frage") or ex.get("input") or ex.get("instruction")
                a = ex.get("completion") or ex.get("answer") or ex.get("antwort") or ex.get("output") or ex.get("response")
                if q and a:
                    chats.append({"messages": [{"role": "user", "content": str(q)}, {"role": "assistant", "content": str(a)}]})
                elif ex.get("text"):
                    texts.append(str(ex["text"]))
    elif lower.endswith(".pdf"):
        from io import BytesIO
        from pypdf import PdfReader
        reader = PdfReader(BytesIO(raw))
        texts.extend(chunk_text("\n\n".join((p.extract_text() or "") for p in reader.pages)))
    else:
        texts.extend(chunk_text(raw.decode("utf-8", "replace")))
    return chats, texts


class Training:
    def __init__(self):
        self.lock = threading.Lock()
        self.state: dict = {"status": "idle"}
        self.proc: subprocess.Popen | None = None
        self.uploads: dict[str, dict] = {}  # upload id -> {name, chats, texts}

    # ----- data
    def add_upload(self, name: str, raw: bytes) -> dict:
        chats, texts = parse_file(name, raw)
        uid = uuid.uuid4().hex[:10]
        self.uploads[uid] = {"name": name, "chats": chats, "texts": texts}
        count = len(chats) + len(texts)
        unit = "examples" if chats else "sections"
        return {"id": uid, "name": name, "count": count, "unit": unit}

    def remove_upload(self, uid: str):
        self.uploads.pop(uid, None)

    # ----- run
    def start(self, opts: dict) -> dict:
        with self.lock:
            if self.state.get("status") in ("running", "paused", "fusing", "preparing"):
                raise RuntimeError("Es läuft schon ein Training.")
            base = opts["base"]
            name = opts["name"].strip() or "Angepasst"
            strength = STRENGTH.get(opts.get("strength", "m"), STRENGTH["m"])
            chats: list[dict] = list(opts.get("chats") or [])
            texts: list[str] = []
            for uid in opts.get("uploads") or []:
                up = self.uploads.get(uid)
                if up:
                    chats += up["chats"]
                    texts += up["texts"]
            if chats and texts:
                # mlx-lm needs one format per dataset: chat examples win, text becomes chat-like prose.
                texts_as_chat = [{"messages": [{"role": "user", "content": "Erzähl mir davon."}, {"role": "assistant", "content": t}]} for t in texts]
                examples = chats + texts_as_chat
            elif chats:
                examples = chats
            else:
                examples = [{"text": t} for t in texts]
            if len(examples) < 4:
                raise RuntimeError("Zu wenige Beispiele. Bitte mindestens 4 hinzufügen.")
            job = JOBS_DIR / datetime.now().strftime("%Y%m%d-%H%M%S")
            data = job / "data"
            data.mkdir(parents=True)
            random.shuffle(examples)
            n_val = max(1, round(len(examples) * 0.1)) if opts.get("autoStop", True) else max(1, len(examples) // 20)
            val, train = examples[:n_val], examples[n_val:]
            for fname, rows in (("train.jsonl", train), ("valid.jsonl", val), ("test.jsonl", val)):
                with open(data / fname, "w") as f:
                    for r in rows:
                        f.write(json.dumps(r, ensure_ascii=False) + "\n")
            batch = 4 if len(train) >= 8 else 1
            iters = max(20, math.ceil(len(train) * strength["epochs"] / batch))
            every = max(10, iters // 20)
            cfg = job / "lora.yaml"
            cfg.write_text(
                f"lora_parameters:\n  rank: {strength['rank']}\n  scale: 20.0\n  dropout: 0.0\n")
            adapters = job / "adapters"
            cmd = [PY, "-m", "mlx_lm", "lora", "--model", base, "--train", "--data", str(data),
                   "--batch-size", str(batch), "--iters", str(iters), "--num-layers", str(strength["layers"]),
                   "--learning-rate", str(strength["lr"]), "--steps-per-eval", str(every),
                   "--save-every", str(every), "--val-batches", "-1", "--adapter-path", str(adapters),
                   "-c", str(cfg), "--grad-checkpoint"]
            self.state = {
                "status": "running", "name": name, "base": base, "baseName": opts.get("baseName") or Path(base).name,
                "strength": opts.get("strength", "m"), "autoStop": bool(opts.get("autoStop", True)),
                "examples": len(examples), "iters": iters, "iter": 0, "every": every,
                "itPerSec": None, "etaSeconds": None, "trainLoss": None, "valLosses": [],
                "bestVal": None, "bestIter": None, "startedAt": time.time(), "job": str(job),
                "message": None, "result": None, "format": opts.get("format", "mlx"),
            }
            logf = open(job / "train.log", "w")
            self.proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
            threading.Thread(target=self._follow, args=(self.proc, logf), daemon=True).start()
            log("Training gestartet", name, base, iters, "Schritte")
            return self.state

    def _follow(self, proc: subprocess.Popen, logf):
        st = self.state
        patience, stale = 3, 0
        stopped_early = False
        ansi = re.compile(r"\x1b\[[0-9;]*m")
        t0 = None
        for raw_line in proc.stdout:  # type: ignore[union-attr]
            logf.write(raw_line)
            logf.flush()
            line = ansi.sub("", raw_line)
            m = re.match(r"\s*(\d+)\s+val\s+([\d.]+)", line)
            if m:
                it, v = int(m.group(1)), float(m.group(2))
                st["iter"] = max(st["iter"], it)
                st["valLosses"].append([it, v])
                if st["bestVal"] is None or v < st["bestVal"] - 0.005:
                    st["bestVal"], st["bestIter"], stale = v, it, 0
                elif it > 0:
                    stale += 1
                    if st["autoStop"] and stale >= patience and st["status"] == "running":
                        stopped_early = True
                        st["message"] = "early"
                        proc.terminate()
                continue
            m = re.match(r"\s*(\d+)\s+([\d.]+)\s*[\u25bc\u25b2\u25ac=-]?\s+[\d,]+\s", line)
            if m:
                it = int(m.group(1))
                st["iter"] = max(st["iter"], it)
                st["trainLoss"] = float(m.group(2))
                now = time.time()
                if t0 is None:
                    t0 = (now, it)
                elif it > t0[1]:
                    rate = (it - t0[1]) / (now - t0[0])
                    st["itPerSec"] = round(rate, 3)
                    st["etaSeconds"] = round((st["iters"] - it) / rate) if rate > 0 else None
        proc.wait()
        logf.close()
        if st.get("status") == "cancelled":
            return
        if st.get("status") == "discarded":
            st["status"] = "idle"
            return
        if proc.returncode not in (0, None) and not stopped_early and st.get("status") != "stopping":
            st["status"] = "error"
            st["message"] = "Training abgebrochen (siehe train.log)."
            return
        self._fuse()

    def _best_adapter(self) -> Path:
        job = Path(self.state["job"])
        adapters = job / "adapters"
        best = self.state.get("bestIter")
        if best and best < self.state.get("iters", 0):
            cand = adapters / f"{best:07d}_adapters.safetensors"
            if cand.exists():
                shutil.copy(cand, adapters / "adapters.safetensors")
        return adapters

    def _fuse(self):
        st = self.state
        st["status"] = "fusing"
        try:
            adapters = self._best_adapter()
            if not (adapters / "adapters.safetensors").exists():
                raise RuntimeError("Es gibt noch keinen gespeicherten Zwischenstand.")
            folder = TUNED_DIR / f"{st['baseName']} · {st['name']} (angepasst)".replace("/", "-")
            if folder.exists():
                folder = Path(f"{folder} {datetime.now():%H%M%S}")
            cmd = [PY, "-m", "mlx_lm", "fuse", "--model", st["base"], "--adapter-path", str(adapters),
                   "--save-path", str(folder)]
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode != 0:
                raise RuntimeError(r.stderr[-400:] or "Zusammenfügen fehlgeschlagen.")
            percent = round(100 * st["iter"] / max(1, st["iters"]))
            info = {
                "name": f"{st['baseName']} · {st['name']}",
                "base": st["base"], "baseName": st["baseName"], "examples": st["examples"],
                "strength": st["strength"], "created": datetime.now().isoformat(timespec="seconds"),
                "stoppedAt": percent if percent < 100 and st.get("message") != "early" else None,
                "early": st.get("message") == "early", "bestVal": st.get("bestVal"), "format": "mlx",
            }
            (folder / "feri-model.json").write_text(json.dumps(info, ensure_ascii=False, indent=2))
            strength_word = {"l": "Leicht", "m": "Mittel", "s": "Stark"}.get(st["strength"], st["strength"])
            (folder / "info.txt").write_text(
                f"Angepasstes Modell (OvertChat Feri)\n\nName: {info['name']}\nBasismodell: {st['base']}\n"
                f"Datum: {info['created']}\nBeispiele: {st['examples']}\nStärke: {strength_word}\n"
                f"Bester Prüfwert: {st.get('bestVal')}\nFormat: MLX (komplettes Modell)\n")
            st["status"] = "done"
            st["result"] = {"path": str(folder), "name": info["name"]}
            log("Feintuning fertig", folder)
        except Exception as e:  # noqa: BLE001
            st["status"] = "error"
            st["message"] = str(e)[:400]
            log("Fehler beim Zusammenfügen", e)

    def pause(self):
        if self.proc and self.state.get("status") == "running":
            self.proc.send_signal(signal.SIGSTOP)
            self.state["status"] = "paused"

    def resume(self):
        if self.proc and self.state.get("status") == "paused":
            self.proc.send_signal(signal.SIGCONT)
            self.state["status"] = "running"

    def stop(self, keep: bool):
        if not self.proc or self.state.get("status") not in ("running", "paused"):
            return
        if self.state.get("status") == "paused":
            self.proc.send_signal(signal.SIGCONT)
        self.state["status"] = "stopping" if keep else "discarded"
        self.state["message"] = "stopped" if keep else None
        self.proc.terminate()

    def reset(self):
        if self.state.get("status") in ("done", "error", "idle"):
            self.state = {"status": "idle"}


training = Training()



# --------------------------------------------------------------------------- Agenten auf diesem Mac

def _agent_paths() -> list[tuple[str, str, list[str]]]:
    home = Path.home()
    claude = sorted(glob.glob(str(home / "Library/Application Support/Claude/claude-code/*/*/claude.app/Contents/MacOS/claude")))
    return [
        ("cc", "Claude Code", claude[-1:] + [str(home / ".local/bin/claude"), "/opt/homebrew/bin/claude"]),
        ("cx", "Codex", ["/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex", "/opt/homebrew/bin/codex"]),
        ("ag", "Gemini / Antigravity", [str(home / ".local/bin/agy"), "/opt/homebrew/bin/agy"]),
        ("he", "Hermes", [str(home / ".local/bin/hermes")]),
        ("oc", "OpenCode", [str(home / ".opencode/bin/opencode"), "/opt/homebrew/bin/opencode", str(home / ".local/bin/opencode")]),
    ]


_agent_cache: dict = {"at": 0.0, "data": []}


def list_agents(force: bool = False) -> list[dict]:
    if not force and time.time() - _agent_cache["at"] < 300:
        return _agent_cache["data"]
    out = []
    for key, name, candidates in _agent_paths():
        path = next((c for c in candidates if c and os.path.isfile(c) and os.access(c, os.X_OK)), None)
        version = None
        if path:
            try:
                r = subprocess.run([path, "--version"], capture_output=True, text=True, timeout=8)
                m = re.search(r"\d+\.\d+(?:\.\d+)?", (r.stdout or r.stderr or ""))
                version = m.group(0) if m else None
            except Exception:  # noqa: BLE001
                pass
        out.append({"id": key, "name": name, "path": path, "version": version})
    _agent_cache.update(at=time.time(), data=out)
    return out


# --------------------------------------------------------------------------- Team (Agenten)

TEAM_DIR = HOME / "Desktop" / "Claude" / "OvertChat-Team"
TEAM_NAMES = {"cc": "Claude Code", "cx": "Codex", "ag": "Gemini / Antigravity", "he": "Hermes",
              "lo": "Lokales Modell", "or": "OpenRouter"}
TEAM_TIMEOUT = 60 * 60
team_lock = threading.Lock()
team_runs: dict[str, dict] = {}
TEAM_CHATS_FILE = STATE_DIR / "team-chats.json"
TEAM_UPLOADS = STATE_DIR / "team-uploads"
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".heic"}
THINK_LEVELS = ("off", "low", "medium", "high")


def team_upload(name: str, data: bytes) -> dict:
    """Keeps an attachment until the next message takes it into the chat folder."""
    if len(data) > 50 * 1024 * 1024:
        raise RuntimeError("Datei zu groß (höchstens 50 MB).")
    safe = re.sub(r"[^\w.\- ]+", "_", Path(name).name).strip() or "datei"
    folder = TEAM_UPLOADS / uuid.uuid4().hex[:12]
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / safe
    path.write_bytes(data)
    return {"path": str(path), "name": safe, "size": len(data), "image": path.suffix.lower() in IMAGE_EXT}


def _attach(files: list, folder: str) -> list[str]:
    """Moves uploaded attachments into the chat folder (Anhänge)."""
    out = []
    target = Path(folder) / "Anhänge"
    for f in files or []:
        src = Path(str(f))
        if TEAM_UPLOADS not in src.parents or not src.is_file():
            continue
        target.mkdir(parents=True, exist_ok=True)
        dest = target / src.name
        n = 1
        while dest.exists():
            dest = target / f"{src.stem}-{n}{src.suffix}"
            n += 1
        shutil.move(str(src), dest)
        shutil.rmtree(src.parent, ignore_errors=True)
        out.append(str(dest))
    return out


def _model_content(prompt: str, files: list[str]):
    """Message content for API models: images as pictures, small text files inline."""
    if not files:
        return prompt
    import base64
    parts: list = []
    text = prompt
    for f in files:
        p = Path(f)
        if p.suffix.lower() in IMAGE_EXT and p.suffix.lower() != ".heic":
            mime = "image/jpeg" if p.suffix.lower() in (".jpg", ".jpeg") else f"image/{p.suffix.lower()[1:]}"
            parts.append({"type": "image_url",
                          "image_url": {"url": f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"}})
        elif p.stat().st_size <= 200_000:
            try:
                text += f"\n\n--- Datei {p.name} ---\n" + p.read_text()
            except UnicodeDecodeError:
                text += f"\n\n(Datei {p.name} ist keine Textdatei und kann hier nicht gelesen werden.)"
        else:
            text += f"\n\n(Datei {p.name} ist zu groß zum Einfügen.)"
    if not parts:
        return text
    return [{"type": "text", "text": text}, *parts]

team_chats: dict[str, dict] = {}


def _load_team_chats() -> None:
    try:
        data = json.loads(TEAM_CHATS_FILE.read_text())
    except Exception:  # noqa: BLE001
        return
    for chat in data.get("chats", []):
        for run in chat.get("runs", []):
            if run.get("status") == "running":
                run["status"] = "stopped"
                for m in run.get("members", []):
                    if m.get("status") in ("running", "waiting"):
                        m.update(status="error", error="Abgebrochen (Dienst neu gestartet).")
            team_runs[run["id"]] = run
        team_chats[chat["id"]] = chat


def _save_team_chats() -> None:
    with team_lock:
        chats = sorted(team_chats.values(), key=lambda c: c["updated"], reverse=True)[:100]
        data = {"chats": [c | {"runs": [team_public(r) for r in c["runs"]]} for c in chats]}
    tmp = TEAM_CHATS_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False))
    tmp.replace(TEAM_CHATS_FILE)


def _history(chat: dict, limit: int = 16000) -> str:
    """Earlier turns of a team chat as plain text, newest last."""
    parts = []
    for run in chat["runs"]:
        if run["mode"] == "single":
            for m in run["members"]:
                ask = m.get("task") or run["task"]
                if m.get("result"):
                    parts.append(f"Nutzer an {m['name']}: {ask}\n{m['name']}: {m['result']}")
        else:
            lead = next((m for m in run["members"] if m["role"] == "l"), None)
            if run.get("files"):
                parts.append("Angehängte Dateien damals: " + ", ".join(run["files"]))
            if lead and lead.get("result"):
                parts.append(f"Nutzer: {run['task']}\nTeam ({lead['name']} leitet): {lead['result']}")
    text = "\n\n".join(parts)
    return text[-limit:]


def _tail(text: str, limit: int = 6000) -> str:
    return text if len(text) <= limit else "…" + text[-limit:]


def _agent_path(member_id: str) -> str | None:
    return next((a["path"] for a in list_agents() if a["id"] == member_id), None)


def _add_usage(member: dict, inp: int | float | None, out: int | float | None, cost: float | None = None) -> None:
    """Adds tokens (and cost in dollars, if known) to what this member used in this run."""
    u = member.setdefault("usage", {"input": 0, "output": 0, "cost": None})
    u["input"] += int(inp or 0)
    u["output"] += int(out or 0)
    if cost is not None:
        u["cost"] = round((u["cost"] or 0) + float(cost), 6)


def _json_objects(text: str) -> list[dict]:
    out = []
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("{"):
            try:
                out.append(json.loads(line))
            except Exception:  # noqa: BLE001
                pass
    if not out:
        match = re.search(r"\{.*\}", text, re.S)
        if match:
            try:
                out.append(json.loads(match.group(0)))
            except Exception:  # noqa: BLE001
                pass
    return out


def _http_chat(host: str, port: int | None, path: str, body: dict, headers: dict, https: bool = False,
               member: dict | None = None) -> str:
    conn = (http.client.HTTPSConnection(host, timeout=TEAM_TIMEOUT) if https
            else http.client.HTTPConnection(host, port, timeout=TEAM_TIMEOUT))
    conn.request("POST", path, json.dumps(body), {"Content-Type": "application/json", **headers})
    resp = conn.getresponse()
    data = json.loads(resp.read() or b"{}")
    if resp.status >= 400:
        message = (data.get("error") or {}).get("message") if isinstance(data.get("error"), dict) else data.get("error")
        raise RuntimeError(str(message or f"HTTP {resp.status}")[:300])
    usage = data.get("usage") or {}
    if member is not None:
        _add_usage(member, usage.get("prompt_tokens"), usage.get("completion_tokens"), usage.get("cost"))
    return (data["choices"][0]["message"].get("content") or "").strip()


def _run_cli(run: dict, member: dict, cmd: list[str], folder: str, result_file: Path | None = None,
             raw: bool = False) -> str:
    proc = subprocess.Popen(cmd, cwd=folder, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, text=True, bufsize=1, start_new_session=True)
    member["pid"] = proc.pid
    output = []
    deadline = time.time() + TEAM_TIMEOUT
    assert proc.stdout is not None
    for line in proc.stdout:
        output.append(line)
        shown = [x for x in output if not x.lstrip().startswith("{")]
        member["output"] = _tail("".join(shown)) or "Arbeitet …"
        if run.get("stopped") or time.time() > deadline:
            break
    if proc.poll() is None:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
        except Exception:  # noqa: BLE001
            proc.terminate()
    code = proc.wait()
    member.pop("pid", None)
    if run.get("stopped"):
        raise RuntimeError("Gestoppt.")
    text = "".join(output).strip()
    if raw:
        if code != 0 and not _json_objects(text):
            raise RuntimeError(_tail(text, 400) or f"Beendet mit Fehlercode {code}.")
        return text
    if result_file and result_file.exists():
        text = result_file.read_text(errors="replace").strip() or text
    if code != 0:
        raise RuntimeError(_tail(text, 400) or f"Beendet mit Fehlercode {code}.")
    lowered = text.lower()
    # Some CLIs print account problems as normal output and still exit with 0.
    if any(sign in lowered for sign in ("requires available credits", "credits exhausted", "please log in",
                                         "use /login to sign in", "not logged in")):
        raise RuntimeError(_tail(text, 400))
    return text


def _check_cli_text(text: str) -> str:
    lowered = text.lower()
    if any(sign in lowered for sign in ("requires available credits", "credits exhausted", "please log in",
                                         "use /login to sign in", "not logged in")):
        raise RuntimeError(_tail(text, 400))
    return text.strip()


def team_ask(run: dict, member: dict, prompt: str) -> str:
    """One task for one team member; returns its answer."""
    mid, folder = member["id"], run["folder"]
    files = run.get("files") or []
    think = run.get("think") or "medium"
    if files and mid not in ("lo", "or"):
        prompt += "\n\nAngehängte Dateien (bitte ansehen bzw. lesen):\n" + "\n".join(f"- {f}" for f in files)
    if run.get("history"):
        prompt = (f"Bisheriger Verlauf dieses Chats (zum Zusammenhang):\n{run['history']}\n\n"
                  f"Neue Nachricht:\n{prompt}")
    if mid == "lo":
        model = run["models"].get("lo")
        if not model:
            raise RuntimeError("Kein lokales Modell geladen.")
        port, name = ensure_runtime(model)
        member["output"] = "Arbeitet …"
        return _http_chat("127.0.0.1", port, "/v1/chat/completions",
                          {"model": name, "messages": [{"role": "user", "content": _model_content(prompt, files)}],
                           "max_tokens": 4000, "stream": False}, {}, member=member)
    if mid == "or":
        model, key = run["models"].get("or"), run.get("openrouterKey")
        if not model or not key:
            raise RuntimeError("Kein OpenRouter-Modell oder Schlüssel eingerichtet.")
        member["output"] = "Arbeitet …"
        return _http_chat("openrouter.ai", None, "/api/v1/chat/completions",
                          {"model": model, "messages": [{"role": "user", "content": _model_content(prompt, files)}],
                           "usage": {"include": True},
                           "reasoning": {"enabled": False} if think == "off" else {"effort": think}},
                          {"Authorization": f"Bearer {key}"}, https=True, member=member)
    path = _agent_path(mid)
    if not path:
        raise RuntimeError(f"{TEAM_NAMES[mid]} ist auf diesem Mac nicht installiert.")
    if mid == "cc":
        cmd = [path, "-p", prompt, "--output-format", "json", "--permission-mode", "acceptEdits",
               "--effort", "low" if think == "off" else think,
               "--add-dir", str(Path(folder) / "Anhänge") if files else folder,
               "--allowedTools", "WebSearch", "WebFetch", "Read"]
        text = _run_cli(run, member, cmd, folder, raw=True)
        data = next((d for d in reversed(_json_objects(text)) if "result" in d or "usage" in d), None)
        if not data:
            return _check_cli_text(text)
        u = data.get("usage") or {}
        _add_usage(member, (u.get("input_tokens") or 0) + (u.get("cache_creation_input_tokens") or 0)
                   + (u.get("cache_read_input_tokens") or 0), u.get("output_tokens"), data.get("total_cost_usd"))
        if data.get("is_error"):
            raise RuntimeError(str(data.get("result") or "Fehler")[:400])
        return _check_cli_text(str(data.get("result") or ""))
    if mid == "cx":
        out = STATE_DIR / f"team-{run['id']}-{mid}-{uuid.uuid4().hex[:6]}.txt"
        cmd = [path, "exec", "--json", "-s", "workspace-write", "--skip-git-repo-check", "-C", folder,
               "-c", f'model_reasoning_effort="{"minimal" if think == "off" else think}"', "-o", str(out)]
        for f in files:
            if Path(f).suffix.lower() in IMAGE_EXT:
                cmd += ["-i", f]
        cmd += ["--", prompt]
        try:
            text = _run_cli(run, member, cmd, folder, raw=True)
            for d in _json_objects(text):
                if d.get("type") == "turn.completed" and d.get("usage"):
                    u = d["usage"]
                    _add_usage(member, u.get("input_tokens"), (u.get("output_tokens") or 0)
                               + (u.get("reasoning_output_tokens") or 0))
            answer = out.read_text(errors="replace").strip() if out.exists() else ""
            if not answer:
                errors = [d.get("message") or (d.get("error") or {}).get("message") for d in _json_objects(text)
                          if d.get("type") in ("error", "turn.failed")]
                raise RuntimeError(str(next((e for e in errors if e), None) or _tail(text, 400) or "Keine Antwort."))
            return _check_cli_text(answer)
        finally:
            out.unlink(missing_ok=True)
    if mid == "ag":
        text = _run_cli(run, member, [path, "-p", prompt, "--output-format", "json",
                                      "--effort", "low" if think == "off" else think,
                                      "--dangerously-skip-permissions"], folder, raw=True)
        data = next((d for d in reversed(_json_objects(text)) if "response" in d or "usage" in d), None)
        if not data:
            return _check_cli_text(text)
        u = data.get("usage") or {}
        _add_usage(member, u.get("input_tokens"), (u.get("output_tokens") or 0) + (u.get("thinking_tokens") or 0))
        if data.get("status") not in (None, "SUCCESS"):
            raise RuntimeError(str(data.get("error") or data.get("response") or data.get("status"))[:400])
        return _check_cli_text(str(data.get("response") or ""))
    if mid == "he":
        usage_file = STATE_DIR / f"team-{run['id']}-he-{uuid.uuid4().hex[:6]}.json"
        try:
            he_cmd = [path, "-z", prompt, "--usage-file", str(usage_file)]
            if think != "medium":
                he_cmd += ["--reasoning", "none" if think == "off" else think]
            text = _run_cli(run, member, he_cmd, folder)
            try:
                u = json.loads(usage_file.read_text())
                u = u.get("usage", u)
                _add_usage(member, u.get("input_tokens") or u.get("prompt_tokens"),
                           u.get("output_tokens") or u.get("completion_tokens"),
                           u.get("cost_usd") or u.get("cost"))
            except Exception:  # noqa: BLE001
                pass
            return text
        finally:
            usage_file.unlink(missing_ok=True)
    raise RuntimeError("Unbekanntes Teammitglied.")


def _work(run: dict, member: dict, prompt: str) -> None:
    member.update(status="running", started=time.time(), error=None)
    try:
        member["result"] = team_ask(run, member, prompt)
        member["status"] = "done"
    except Exception as e:  # noqa: BLE001
        member.update(status="error", error=str(e)[:400])
    member["ended"] = time.time()


def _parallel(run: dict, jobs: list[tuple[dict, str]]) -> None:
    threads = [threading.Thread(target=_work, args=(run, m, p), daemon=True) for m, p in jobs]
    for t in threads:
        t.start()
    for t in threads:
        t.join()


def _plan_json(text: str) -> dict | None:
    match = re.search(r"\{.*\}", text, re.S)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except Exception:  # noqa: BLE001
        return None


def _team_flow(run: dict) -> None:
    try:
        members = run["members"]
        if run["mode"] == "single":
            _parallel(run, [(m, m["task"] or run["task"]) for m in members])
            return
        lead = next(m for m in members if m["role"] == "l")
        helpers = [m for m in members if m["role"] == "h"]
        if not helpers:
            _work(run, lead, run["task"])
            return
        # 1. The lead answers the user itself or hands parts to its helpers.
        lead["phase"] = "plan"
        roster = "\n".join(f'- "{h["id"]}": {TEAM_NAMES[h["id"]]}' for h in helpers)
        plan_prompt = (
            f"Du bist der Leiter eines Teams und sprichst als Einziger mit dem Nutzer. Nachricht des Nutzers:\n"
            f"{run['task']}\n\nDeine Helfer (id: Name) arbeiten nur für dich, nie direkt mit dem Nutzer:\n{roster}\n\n"
            "Entscheide selbst: Kannst du die Nachricht allein gut beantworten (z. B. Frage, kurze Sache), "
            "dann tu es. Brauchst du Hilfe (z. B. Recherche – Gemini / Antigravity hat Google-Suche – oder "
            "größere Arbeit), gib Teilaufgaben an passende Helfer. Antworte NUR mit JSON, ohne weiteren Text:\n"
            '{"aufgaben": [{"helfer": "<id>", "aufgabe": "<Teilaufgabe>"}], "antwort": "<deine Antwort an den Nutzer, '
            'nur wenn aufgaben leer ist>"}'
        )
        _work(run, lead, plan_prompt)
        plan = _plan_json(lead.get("result") or "") if lead["status"] == "done" else None
        picked = {i.get("helfer") for i in (plan or {}).get("aufgaben") or [] if i.get("aufgabe")}
        for h in helpers:
            if h["id"] not in picked:
                h["status"] = "skipped"
        if lead["status"] != "done":
            return
        if plan is None:
            return  # No JSON: the lead answered directly; keep its text as the answer.
        if not [i for i in plan.get("aufgaben") or [] if i.get("helfer") in {h["id"] for h in helpers}]:
            if plan.get("antwort"):
                lead["result"] = str(plan["antwort"])
                return
            lead["phase"] = "final"
            _work(run, lead, run["task"])
            return
        # The plan is not the answer: the lead waits for its helpers now.
        lead.update(status="waiting", result=None, phase="wait")
        tasks: dict[str, str] = {}
        for item in plan.get("aufgaben") or []:
            hid, text = item.get("helfer"), item.get("aufgabe")
            if hid in {h["id"] for h in helpers} and text:
                tasks[hid] = (tasks[hid] + "\n" if hid in tasks else "") + str(text)
        unused = [h for h in helpers if h["id"] not in tasks]
        for h in unused:
            h.update(status="skipped")
        helpers = [h for h in helpers if h["id"] in tasks]
        run["plan"] = [{"id": h["id"], "task": tasks[h["id"]]} for h in helpers]
        for h in helpers:
            h["task"] = tasks[h["id"]]
        if run.get("stopped"):
            return
        # 2. Helpers work in parallel.
        _parallel(run, [(h, f"{tasks[h['id']]}\n\n(Teil des Gesamtauftrags: {run['task']})") for h in helpers])
        if run.get("stopped"):
            return
        # 3. The lead brings the results together.
        lead["phase"] = "final"
        results = "\n\n".join(
            f"### {TEAM_NAMES[h['id']]}\n" + (_tail(h.get("result") or "", 8000) if h["status"] == "done"
                                              else f"(Fehler: {h.get('error')})")
            for h in helpers)
        _work(run, lead, f"Nachricht des Nutzers:\n{run['task']}\n\nErgebnisse deiner Helfer:\n{results}\n\n"
                         "Prüfe die Ergebnisse, führe sie zusammen und antworte dem Nutzer mit dem fertigen Ergebnis.")
    finally:
        run["status"] = "stopped" if run.get("stopped") else (
            "error" if all(m["status"] in ("error", "skipped") for m in run["members"]) else "done")
        run["ended"] = time.time()
        run.pop("openrouterKey", None)
        chat = team_chats.get(run.get("chatId") or "")
        if chat:
            chat["updated"] = time.time()
        try:
            _save_team_chats()
        except Exception as e:  # noqa: BLE001
            log("team chats save", e)


def team_start(body: dict) -> dict:
    mode = "single" if body.get("mode") == "single" else "team"
    raw = [m for m in body.get("members") or [] if m.get("id") in TEAM_NAMES]
    task = str(body.get("task") or "").strip()
    if mode == "team":
        leads = [m for m in raw if m.get("role") == "l"]
        if len(leads) != 1:
            raise RuntimeError("Genau ein Leiter wählen.")
        raw = [m for m in raw if m.get("role") in ("l", "h")]
        if not task and not body.get("files"):
            raise RuntimeError("Bitte einen Auftrag eingeben.")
        task = task or "Sieh dir die angehängten Dateien an."
    else:
        if not raw:
            raise RuntimeError("Mindestens einen Agenten einschalten.")
        if not task and body.get("files"):
            task = "Sieh dir die angehängten Dateien an."
        if not task and any(not str(m.get("task") or "").strip() for m in raw):
            raise RuntimeError("Jeder eingeschaltete Agent braucht einen Auftrag.")
    chat = team_chats.get(str(body.get("chatId") or ""))
    folder = str(body.get("folder") or "").strip() or (chat["folder"] if chat else "")
    if not folder:
        folder = str(TEAM_DIR / datetime.now().strftime("%Y-%m-%d %H-%M"))
    Path(folder).expanduser().mkdir(parents=True, exist_ok=True)
    run = {
        "id": uuid.uuid4().hex[:10], "mode": mode, "task": task, "status": "running",
        "folder": str(Path(folder).expanduser()), "created": time.time(), "ended": None, "plan": None,
        "models": {"lo": body.get("localModel"), "or": body.get("openrouterModel")},
        "openrouterKey": body.get("openrouterKey"),
        "think": body.get("think") if body.get("think") in THINK_LEVELS else "medium",
        "members": [{"id": m["id"], "name": TEAM_NAMES[m["id"]], "role": m.get("role", "h"),
                     "task": str(m.get("task") or "").strip(), "status": "waiting", "output": "",
                     "result": None, "error": None} for m in raw],
    }
    run["files"] = _attach(body.get("files") or [], run["folder"])
    run["fileNames"] = [Path(f).name for f in run["files"]]
    title = task or next((m["task"] for m in run["members"] if m["task"]), "") or ", ".join(run["fileNames"])
    with team_lock:
        if not chat:
            chat = {"id": uuid.uuid4().hex[:10], "title": title[:80], "folder": run["folder"],
                    "created": time.time(), "updated": time.time(), "runs": []}
            team_chats[chat["id"]] = chat
        run["history"] = _history(chat)
        run["chatId"] = chat["id"]
        chat["runs"].append(run)
        chat["updated"] = time.time()
        team_runs[run["id"]] = run
    _save_team_chats()
    threading.Thread(target=_team_flow, args=(run,), daemon=True).start()
    return team_public(run)


def team_public(run: dict) -> dict:
    return {k: v for k, v in run.items() if k not in ("openrouterKey", "models", "history", "stopped")} | {
        "members": [{k: v for k, v in m.items() if k != "pid"} for m in run["members"]]}


def team_stop(run_id: str) -> dict:
    run = team_runs.get(run_id)
    if not run:
        raise RuntimeError("Lauf nicht gefunden.")
    run["stopped"] = True
    for m in run["members"]:
        pid = m.get("pid")
        if pid:
            try:
                os.killpg(pid, signal.SIGTERM)
            except Exception:  # noqa: BLE001
                pass
    return team_public(run)

# --------------------------------------------------------------------------- HTTP

def gb_text(n: int) -> str:
    return f"{n / 1024**3:.1f}".replace(".", ",")


class Handler(BaseHTTPRequestHandler):
    server_version = "FeriLocalAI/1.0"

    def log_message(self, fmt, *args):
        pass

    def _json(self, code: int, data):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _auth(self) -> bool:
        tok = token()
        if tok and self.headers.get("Authorization") == f"Bearer {tok}":
            return True
        self._json(401, {"error": "unauthorized"})
        return False

    def _body(self) -> dict:
        n = int(self.headers.get("Content-Length") or 0)
        if not n:
            return {}
        raw = self.rfile.read(n)
        try:
            return json.loads(raw)
        except Exception:
            return {}

    # ----- proxy for /v1
    def _proxy(self, method: str):
        n = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(n) if n else b""
        if self.path.rstrip("/") == "/v1/models":
            models = [{"id": m["path"], "object": "model", "owned_by": "local"} for m in list_models()]
            models += [{"id": t["path"], "object": "model", "owned_by": "local"} for t in list_tuned()]
            return self._json(200, {"object": "list", "data": models})
        try:
            body = json.loads(raw or b"{}")
            model = body.get("model") or ""
            port, name = ensure_runtime(model)
        except Exception as e:  # noqa: BLE001
            return self._json(503, {"error": {"message": str(e)}})
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=1800)
        headers = {"Content-Type": "application/json"}
        conn.request(method, self.path, raw, headers)
        resp = conn.getresponse()
        self.send_response(resp.status)
        for k, v in resp.getheaders():
            if k.lower() in ("content-length", "transfer-encoding", "connection"):
                continue
            self.send_header(k, v)
        self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()
        while True:
            chunk = resp.read1(65536) if hasattr(resp, "read1") else resp.read(65536)
            if not chunk:
                break
            self.wfile.write(f"{len(chunk):X}\r\n".encode() + chunk + b"\r\n")
            self.wfile.flush()
        self.wfile.write(b"0\r\n\r\n")

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/health":
            return self._json(200, {"ok": True})
        if not self._auth():
            return
        if url.path.startswith("/v1/"):
            return self._proxy("GET")
        if url.path == "/api/system":
            return self._json(200, system_info())
        if url.path == "/api/models":
            return self._json(200, {"models": list_models(), "downloads": list(downloads.values())})
        if url.path == "/api/agents":
            return self._json(200, {"agents": list_agents("fresh" in url.query)})
        if url.path == "/api/tuned":
            return self._json(200, {"models": list_tuned()})
        if url.path == "/api/team/chats":
            chats = sorted(team_chats.values(), key=lambda c: c["updated"], reverse=True)
            return self._json(200, {"chats": [{k: c[k] for k in ("id", "title", "folder", "updated")} |
                                              {"running": any(r["status"] == "running" for r in c["runs"])}
                                              for c in chats]})
        if url.path == "/api/team/chat":
            chat = team_chats.get(parse_qs(url.query).get("id", [""])[0])
            if not chat:
                return self._json(404, {"error": "Chat nicht gefunden."})
            return self._json(200, chat | {"runs": [team_public(r) for r in chat["runs"]]})
        if url.path == "/api/team/runs":
            runs = sorted(team_runs.values(), key=lambda r: r["created"], reverse=True)
            return self._json(200, {"runs": [team_public(r) for r in runs]})
        if url.path == "/api/training":
            st = dict(training.state)
            st["uploads"] = [{"id": k, "name": v["name"], "count": len(v["chats"]) + len(v["texts"]),
                              "unit": "examples" if v["chats"] else "sections"} for k, v in training.uploads.items()]
            return self._json(200, st)
        self._json(404, {"error": "not found"})

    def do_POST(self):
        url = urlparse(self.path)
        if not self._auth():
            return
        if url.path.startswith("/v1/"):
            return self._proxy("POST")
        try:
            if url.path == "/api/team/upload":
                q = parse_qs(url.query)
                n = int(self.headers.get("Content-Length") or 0)
                return self._json(200, team_upload((q.get("name") or ["datei"])[0], self.rfile.read(n)))
            if url.path == "/api/upload":
                q = parse_qs(url.query)
                name = (q.get("name") or ["daten.txt"])[0]
                n = int(self.headers.get("Content-Length") or 0)
                return self._json(200, training.add_upload(name, self.rfile.read(n)))
            b = self._body()
            if url.path == "/api/download":
                return self._json(200, start_download(b["repo"], b.get("format", "mlx"), b.get("name") or b["repo"],
                                                     b.get("capabilities", ""), b.get("quant", "Q4_K_M"),
                                                     b.get("hfToken") or None))
            if url.path == "/api/models/delete":
                p = Path(b["path"])
                folder = p.parent if p.suffix == ".gguf" else p
                if MODELS_DIR in folder.parents or TUNED_DIR in folder.parents:
                    shutil.rmtree(folder, ignore_errors=True)
                return self._json(200, {"ok": True})
            if url.path == "/api/training/start":
                return self._json(200, training.start(b))
            if url.path == "/api/training/pause":
                training.pause(); return self._json(200, training.state)
            if url.path == "/api/training/resume":
                training.resume(); return self._json(200, training.state)
            if url.path == "/api/training/stop":
                training.stop(bool(b.get("keep"))); return self._json(200, training.state)
            if url.path == "/api/training/reset":
                training.reset(); return self._json(200, training.state)
            if url.path == "/api/training/upload/delete":
                training.remove_upload(b["id"]); return self._json(200, {"ok": True})
            if url.path == "/api/compare":
                prompt = b["prompt"][:4000]
                return self._json(200, {"base": chat_once(b["base"], prompt), "tuned": chat_once(b["tuned"], prompt)})
            if url.path == "/api/reveal":
                p = Path(b["path"])
                if BASE in p.parents or p == BASE:
                    subprocess.run(["open", "-R", str(p)])
                elif any(str(p) == r["folder"] for r in team_runs.values()):
                    subprocess.run(["open", str(p)])
                return self._json(200, {"ok": True})
            if url.path == "/api/copy":
                src, dest = Path(b["path"]), Path(os.path.expanduser(b.get("dest") or "~/Downloads"))
                if TUNED_DIR not in src.parents:
                    return self._json(400, {"error": "invalid path"})
                target = dest / src.name
                threading.Thread(target=shutil.copytree, args=(src, target), kwargs={"dirs_exist_ok": True}, daemon=True).start()
                return self._json(200, {"ok": True, "target": str(target)})
            if url.path == "/api/team/start":
                return self._json(200, team_start(b))
            if url.path == "/api/team/stop":
                return self._json(200, team_stop(str(b.get("id") or "")))
            if url.path == "/api/choose-folder":
                r = subprocess.run(["osascript", "-e", 'POSIX path of (choose folder with prompt "Zielordner wählen")'],
                                   capture_output=True, text=True)
                return self._json(200, {"path": r.stdout.strip() or None})
        except Exception as e:  # noqa: BLE001
            return self._json(400, {"error": str(e)[:400]})
        self._json(404, {"error": "not found"})


def main():
    if not Path(TOKEN_FILE).exists():
        Path(TOKEN_FILE).write_text(uuid.uuid4().hex + uuid.uuid4().hex)
        os.chmod(TOKEN_FILE, 0o600)
    _load_team_chats()
    log(f"Lokale KI läuft auf {HOST}:{PORT}, Modelle in {BASE}")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()

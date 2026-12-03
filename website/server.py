"""Local HTTP server + UCI bridge for the ChessAI 1.0 website.

Serves d:\\GEMINI\\ (including /website/ and /ChessAI.exe) and exposes:
  GET  /api/health   -> engine readiness check
  POST /api/newgame  -> sends `ucinewgame` + `isready` to ChessAI.exe
  POST /api/uci      -> runs `position ...` + `go movetime ...` and returns JSON
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import threading
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

WEBSITE_DIR = Path(__file__).resolve().parent
ROOT_DIR = WEBSITE_DIR.parent


def _resolve_engine_path() -> Path:
    env_bin = os.environ.get("CHESSAI_BIN")
    if env_bin:
        return Path(env_bin)
    candidates = (
        [ROOT_DIR / "ChessAI.exe"]
        if os.name == "nt"
        else [ROOT_DIR / "ChessAI", ROOT_DIR / "build" / "ChessAI"]
    )
    for cand in candidates:
        if cand.exists():
            return cand
    return candidates[0]


ENGINE_PATH = _resolve_engine_path()
DEFAULT_PORT = int(os.environ.get("PORT") or os.environ.get("CHESSAI_PORT", "8080"))
DEFAULT_HOST = os.environ.get("CHESSAI_HOST") or (
    "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1"
)


class UciEngineBridge:
    """Thread-safe persistent wrapper around ChessAI.exe."""

    def __init__(self, engine_path: Path) -> None:
        self.engine_path = engine_path
        self._lock = threading.Lock()
        self._proc: subprocess.Popen[str] | None = None
        self._skill: int = 20
        self._threads: int = 1

    def _ensure_started(self) -> subprocess.Popen[str]:
        if self._proc is not None and self._proc.poll() is None:
            return self._proc

        if not self.engine_path.exists():
            raise FileNotFoundError(f"Engine binary not found: {self.engine_path}")

        creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        self._proc = subprocess.Popen(
            [str(self.engine_path)],
            cwd=str(ROOT_DIR),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            creationflags=creationflags,
        )
        self._send("uci")
        self._read_until("uciok")
        self._send("isready")
        self._read_until("readyok")
        self._skill = 20
        self._threads = 1
        return self._proc

    def _raise_proc_error(self, context: str) -> None:
        assert self._proc is not None
        out = ""
        try:
            if self._proc.stdout is not None:
                out = self._proc.stdout.read().strip()
        except Exception:
            pass
        rc = self._proc.poll()
        if rc is None:
            try:
                rc = self._proc.wait(timeout=1)
            except Exception:
                rc = None
        self._proc = None
        detail = f" ({out})" if out else ""
        raise RuntimeError(f"Engine exited during {context} [rc={rc}]{detail}")

    def _send(self, cmd: str) -> None:
        assert self._proc is not None and self._proc.stdin is not None
        try:
            self._proc.stdin.write(cmd + "\n")
            self._proc.stdin.flush()
        except BrokenPipeError:
            self._raise_proc_error(f"send '{cmd}'")

    def _read_until(self, prefix: str) -> list[str]:
        assert self._proc is not None and self._proc.stdout is not None
        lines: list[str] = []
        for raw in self._proc.stdout:
            line = raw.strip()
            if not line:
                continue
            lines.append(line)
            if line.startswith(prefix):
                return lines
        self._raise_proc_error(f"wait for '{prefix}'")
        return lines

    def new_game(self) -> None:
        with self._lock:
            self._ensure_started()
            self._send("ucinewgame")
            self._send("isready")
            self._read_until("readyok")

    def best_move(
        self,
        fen: str = "startpos",
        moves: list[str] | None = None,
        movetime: int = 500,
        skill: int = 20,
        threads: int = 1,
    ) -> dict[str, Any]:
        moves = moves or []
        movetime = max(50, min(int(movetime), 10000))
        skill = max(0, min(int(skill), 20))
        threads = max(1, min(int(threads), 16))

        # Basic sanitization for UCI strings
        uci_move_re = re.compile(r"^[a-h][1-8][a-h][1-8][qrbn]?$")
        clean_moves = [m for m in moves if uci_move_re.match(m)]

        with self._lock:
            self._ensure_started()

            changed = False
            if skill != self._skill:
                self._send(f"setoption name Skill Level value {skill}")
                self._skill = skill
                changed = True

            if threads != self._threads:
                self._send(f"setoption name Threads value {threads}")
                self._threads = threads
                changed = True

            if changed:
                self._send("isready")
                self._read_until("readyok")

            if fen == "startpos" or not fen:
                pos_cmd = "position startpos"
            else:
                safe_fen = fen.replace("\n", " ").replace("\r", " ").strip()
                pos_cmd = f"position fen {safe_fen}"

            if clean_moves:
                pos_cmd += " moves " + " ".join(clean_moves)

            self._send(pos_cmd)
            self._send(f"go movetime {movetime}")
            lines = self._read_until("bestmove")

        bestmove = None
        ponder = None
        last_info: dict[str, Any] = {
            "depth": None,
            "seldepth": None,
            "scoreType": None,
            "scoreValue": None,
            "nodes": None,
            "nps": None,
            "pv": [],
        }

        for line in lines:
            if line.startswith("info ") and " pv " in line:
                m_depth = re.search(r"\bdepth (\d+)", line)
                m_sel = re.search(r"\bseldepth (\d+)", line)
                m_nodes = re.search(r"\bnodes (\d+)", line)
                m_nps = re.search(r"\bnps (\d+)", line)
                m_score = re.search(r"\bscore (cp|mate) (-?\d+)", line)
                m_pv = re.search(r"\bpv (.+)$", line)

                if m_depth:
                    last_info["depth"] = int(m_depth.group(1))
                if m_sel:
                    last_info["seldepth"] = int(m_sel.group(1))
                if m_nodes:
                    last_info["nodes"] = int(m_nodes.group(1))
                if m_nps:
                    last_info["nps"] = int(m_nps.group(1))
                if m_score:
                    last_info["scoreType"] = m_score.group(1)
                    last_info["scoreValue"] = int(m_score.group(2))
                if m_pv:
                    last_info["pv"] = m_pv.group(1).split()
            elif line.startswith("bestmove "):
                parts = line.split()
                if len(parts) >= 2:
                    bestmove = parts[1]
                if len(parts) >= 4 and parts[2] == "ponder":
                    ponder = parts[3]

        return {
            "bestmove": bestmove,
            "ponder": ponder,
            **last_info,
        }


ENGINE = UciEngineBridge(ENGINE_PATH)


class ChessAIRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def _send_json(self, payload: dict[str, Any], status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/" or self.path == "":
            self.send_response(HTTPStatus.FOUND)
            self.send_header("Location", "/website/index.html")
            self.end_headers()
            return

        if self.path == "/api/health":
            self._send_json(
                {
                    "ok": ENGINE_PATH.exists(),
                    "engine": "ChessAI 1.0",
                    "binary": str(ENGINE_PATH),
                }
            )
            return

        super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(length) if length > 0 else b"{}"
        try:
            data = json.loads(raw_body.decode("utf-8"))
        except json.JSONDecodeError:
            self._send_json({"error": "Invalid JSON"}, HTTPStatus.BAD_REQUEST)
            return

        try:
            if self.path == "/api/newgame":
                ENGINE.new_game()
                self._send_json({"ok": True})
                return

            if self.path == "/api/uci":
                result = ENGINE.best_move(
                    fen=data.get("fen", "startpos"),
                    moves=data.get("moves", []),
                    movetime=data.get("movetime", 500),
                    skill=data.get("skill", 20),
                    threads=data.get("threads", 1),
                )
                self._send_json(result)
                return

            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
        except Exception as exc:  # pragma: no cover - runtime safety
            self._send_json({"error": str(exc)}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        # Keep console output concise
        if args and "/api/" in str(args[0]):
            sys.stderr.write(f"[ChessAI-Web] {args[0]} -> {args[1]}\n")


def main() -> None:
    port = DEFAULT_PORT
    host = DEFAULT_HOST
    server = ThreadingHTTPServer((host, port), ChessAIRequestHandler)
    print(f"ChessAI 1.0 Web & UCI Server running at http://{host}:{port}/website/")
    print(f"Engine binary: {ENGINE_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down ChessAI server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

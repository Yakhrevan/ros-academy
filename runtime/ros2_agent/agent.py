#!/usr/bin/env python3
"""Isolated local ROS 2 Humble/Jazzy execution agent for ROS Academy 2.0.

Security model:
- Binds to 127.0.0.1 by default.
- Requires Bearer token authentication when ROS_ACADEMY_AGENT_TOKEN is set.
- Never invokes shell=True; only allowlisted ROS 2 / colcon commands are permitted.
- Enforces strict workspace path containment (no '..' or symlink escape).
"""

from __future__ import annotations

import hmac
import json
import os
import shutil
import subprocess
import tempfile
import time
from dataclasses import dataclass
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

SCHEMA_VERSION = "2.0.0"
ALLOWED_ORIGINS = {"https://yakhrevan.github.io", "http://127.0.0.1:4173", "http://localhost:5173"}

ALLOWED_COMMANDS: dict[str, list[str]] = {
    "colcon_build": ["colcon", "build", "--symlink-install"],
    "colcon_test": ["colcon", "test"],
    "ros2_node_list": ["ros2", "node", "list"],
    "ros2_topic_list": ["ros2", "topic", "list"],
    "ros2_service_list": ["ros2", "service", "list"],
    "ros2_action_list": ["ros2", "action", "list"],
    "ros2_doctor": ["ros2", "doctor", "--report"],
    "check_urdf": ["check_urdf", "src/diff_drive_controller/urdf/amr_robot.urdf.xacro"],
}


@dataclass(frozen=True)
class AgentConfig:
    host: str = "127.0.0.1"
    port: int = 8765
    workspace_root: Path = Path(tempfile.gettempdir()) / "ros_academy_ws"
    auth_token: str = ""
    timeout_sec: int = 60


def detect_ros_distro() -> str:
    distro = os.environ.get("ROS_DISTRO", "").strip().lower()
    if distro in {"humble", "jazzy"}:
        return distro
    for candidate in ("jazzy", "humble"):
        if Path(f"/opt/ros/{candidate}/setup.bash").exists():
            return candidate
    return "none"


def detect_tools() -> dict[str, bool]:
    return {
        "colcon": shutil.which("colcon") is not None,
        "ros2": shutil.which("ros2") is not None,
        "check_urdf": shutil.which("check_urdf") is not None,
        "gz": shutil.which("gz") is not None or shutil.which("ign") is not None,
        "rviz2": shutil.which("rviz2") is not None,
    }


def resolve_safe_path(workspace_root: Path, relative_path: str) -> Path:
    if not relative_path or relative_path.startswith("/") or "\\" in relative_path:
        raise ValueError(f"Invalid relative path: {relative_path!r}")
    root_resolved = workspace_root.resolve()
    candidate = (root_resolved / relative_path).resolve()
    if candidate != root_resolved and root_resolved not in candidate.parents:
        raise ValueError(f"Path escapes isolated workspace: {relative_path!r}")
    return candidate


def sync_workspace_files(workspace_root: Path, files: list[dict[str, str]]) -> list[str]:
    pkg_root = workspace_root / "src" / "diff_drive_controller"
    pkg_root.mkdir(parents=True, exist_ok=True)
    written: list[str] = []
    for entry in files:
        rel = entry.get("path", "")
        content = entry.get("content", "")
        if not isinstance(rel, str) or not isinstance(content, str):
            raise ValueError("Each file entry must include string 'path' and 'content'.")
        target = resolve_safe_path(pkg_root, rel)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        written.append(rel)
    return written


def run_allowlisted_command(
    config: AgentConfig, command_id: str
) -> dict[str, Any]:
    if command_id not in ALLOWED_COMMANDS:
        raise ValueError(f"Command {command_id!r} is not in the allowlist.")
    argv = ALLOWED_COMMANDS[command_id]
    binary = argv[0]
    if shutil.which(binary) is None:
        return {
            "exitCode": 127,
            "stdout": "",
            "stderr": f"Executable {binary!r} not found in PATH (ROS_DISTRO={detect_ros_distro()}).",
            "durationMs": 0,
            "rosDistro": detect_ros_distro(),
        }
    config.workspace_root.mkdir(parents=True, exist_ok=True)
    t0 = time.monotonic()
    try:
        proc = subprocess.run(
            argv,
            cwd=str(config.workspace_root),
            shell=False,
            capture_output=True,
            text=True,
            timeout=config.timeout_sec,
            check=False,
        )
        elapsed_ms = int((time.monotonic() - t0) * 1000)
        return {
            "exitCode": proc.returncode,
            "stdout": proc.stdout,
            "stderr": proc.stderr,
            "durationMs": elapsed_ms,
            "rosDistro": detect_ros_distro(),
        }
    except subprocess.TimeoutExpired:
        elapsed_ms = int((time.monotonic() - t0) * 1000)
        return {
            "exitCode": 124,
            "stdout": "",
            "stderr": f"Command timed out after {config.timeout_sec}s.",
            "durationMs": elapsed_ms,
            "rosDistro": detect_ros_distro(),
        }


def make_handler(config: AgentConfig) -> type[BaseHTTPRequestHandler]:
    class AgentHandler(BaseHTTPRequestHandler):
        def _send_cors(self) -> None:
            origin = self.headers.get("Origin", "")
            if origin in ALLOWED_ORIGINS or origin.startswith("http://127.0.0.1:") or origin.startswith("http://localhost:"):
                self.send_header("Access-Control-Allow-Origin", origin)
                self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

        def _send_json(self, status: int, payload: dict[str, Any]) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self._send_cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _authorized(self) -> bool:
            if not config.auth_token:
                return True
            header = self.headers.get("Authorization", "")
            expected = f"Bearer {config.auth_token}"
            return hmac.compare_digest(header, expected)

        def do_OPTIONS(self) -> None:  # noqa: N802
            self.send_response(HTTPStatus.NO_CONTENT)
            self._send_cors()
            self.end_headers()

        def do_GET(self) -> None:  # noqa: N802
            if not self._authorized():
                self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Unauthorized"})
                return
            if self.path == "/health":
                self._send_json(
                    HTTPStatus.OK,
                    {
                        "schemaVersion": SCHEMA_VERSION,
                        "status": "ok",
                        "rosDistro": detect_ros_distro(),
                        "tools": detect_tools(),
                        "allowedCommands": sorted(ALLOWED_COMMANDS.keys()),
                        "workspaceRoot": str(config.workspace_root),
                    },
                )
                return
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

        def do_POST(self) -> None:  # noqa: N802
            if not self._authorized():
                self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Unauthorized"})
                return
            length = int(self.headers.get("Content-Length", "0") or "0")
            if length > 2_000_000:
                self._send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Payload too large"})
                return
            try:
                raw = self.rfile.read(length)
                data = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON"})
                return

            if self.path == "/workspace/sync":
                files = data.get("files")
                if not isinstance(files, list):
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": "'files' must be a list"})
                    return
                try:
                    written = sync_workspace_files(config.workspace_root, files)
                except ValueError as exc:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
                    return
                self._send_json(HTTPStatus.OK, {"synced": written})
                return

            if self.path == "/exec":
                command_id = data.get("commandId")
                if not isinstance(command_id, str):
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": "'commandId' must be a string"})
                    return
                try:
                    result = run_allowlisted_command(config, command_id)
                except ValueError as exc:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
                    return
                self._send_json(HTTPStatus.OK, result)
                return

            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

        def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
            return

    return AgentHandler


def main() -> None:
    cfg = AgentConfig(
        host=os.environ.get("ROS_ACADEMY_AGENT_HOST", "127.0.0.1"),
        port=int(os.environ.get("ROS_ACADEMY_AGENT_PORT", "8765")),
        workspace_root=Path(os.environ.get("ROS_ACADEMY_WORKSPACE", str(Path(tempfile.gettempdir()) / "ros_academy_ws"))),
        auth_token=os.environ.get("ROS_ACADEMY_AGENT_TOKEN", ""),
    )
    server = ThreadingHTTPServer((cfg.host, cfg.port), make_handler(cfg))
    print(f"ROS Academy Agent v{SCHEMA_VERSION} listening on http://{cfg.host}:{cfg.port} (ROS_DISTRO={detect_ros_distro()})")
    server.serve_forever()


if __name__ == "__main__":
    main()

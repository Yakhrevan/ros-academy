import json
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from agent import AgentConfig, make_handler, resolve_safe_path, run_allowlisted_command, sync_workspace_files


class Ros2AgentTests(unittest.TestCase):
    def test_path_traversal_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            with self.assertRaises(ValueError):
                resolve_safe_path(root, "../etc/passwd")
            with self.assertRaises(ValueError):
                resolve_safe_path(root, "/etc/passwd")
            safe = resolve_safe_path(root, "src/node.cpp")
            self.assertTrue(str(safe).startswith(str(root.resolve())))

    def test_sync_and_allowlist_enforcement(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cfg = AgentConfig(workspace_root=Path(tmp), auth_token="secret-token")
            written = sync_workspace_files(
                cfg.workspace_root,
                [{"path": "package.xml", "content": "<package/>"}],
            )
            self.assertEqual(written, ["package.xml"])
            self.assertTrue((cfg.workspace_root / "src/diff_drive_controller/package.xml").exists())

            with self.assertRaises(ValueError):
                run_allowlisted_command(cfg, "rm_rf_root")

    def test_http_auth_and_health(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            cfg = AgentConfig(host="127.0.0.1", port=0, workspace_root=Path(tmp), auth_token="tok123")
            server = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(cfg))
            port = server.server_address[1]
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                with self.assertRaises(HTTPError) as ctx:
                    urlopen(f"http://127.0.0.1:{port}/health")
                self.assertEqual(ctx.exception.code, 401)

                req = Request(
                    f"http://127.0.0.1:{port}/health",
                    headers={"Authorization": "Bearer tok123"},
                )
                with urlopen(req) as resp:
                    self.assertEqual(resp.status, 200)
                    payload = json.loads(resp.read().decode("utf-8"))
                    self.assertEqual(payload["status"], "ok")
                    self.assertIn("colcon_build", payload["allowedCommands"])
            finally:
                server.shutdown()
                server.server_close()


if __name__ == "__main__":
    unittest.main()

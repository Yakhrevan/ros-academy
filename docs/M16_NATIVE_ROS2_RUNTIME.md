# M16: Native ROS 2 Runtime (Humble & Jazzy Execution Agent)

**Branch:** `feature/m16-native-ros2-runtime`  
**Route:** `#/runtime`

---

## 1. Implementation Scope
- **Isolated Local ROS 2 Agent (`runtime/ros2_agent/agent.py`):**
  - Binds to `127.0.0.1:8765` by default with optional Bearer token authentication (`ROS_ACADEMY_AGENT_TOKEN` compared via `hmac.compare_digest`).
  - Strict workspace path containment (`resolve_safe_path`) rejecting `..`, absolute paths, and symlink escapes.
  - Shell-free (`shell=False`) allowlisted execution (`colcon_build`, `colcon_test`, `ros2_node_list`, `ros2_topic_list`, `ros2_service_list`, `ros2_action_list`, `ros2_doctor`, `check_urdf`) with timeouts.
  - Auto-detects `ROS_DISTRO` (`humble`, `jazzy`, or `none`) and installed tools (`colcon`, `ros2`, `check_urdf`, `gz`/`ign`, `rviz2`).
- **Containerized Isolation (`runtime/ros2_agent/Dockerfile`, `docker-compose.yml`):**
  - Non-root `academy` user, `no-new-privileges:true`, and CPU/memory limits for ROS 2 Humble/Jazzy containers.
- **Frontend Bridge (`src/features/runtime/ros2AgentClient.ts`, `src/components/runtime/NativeRuntimeView.tsx`):**
  - Lazy-loaded `#/runtime` view that keeps tokens in memory only, syncs IDE package files, and displays real stdout/stderr without fabricating ROS 2 output when disconnected.

---

## 2. Automated Verification
- `python3 -m unittest discover -s runtime/ros2_agent -v`: **3/3 tests passed**.
- `npm test`: **45/45 test files, 236/236 tests passed**.
- `npm run build` & `PLAYWRIGHT_PRODUCTION=1 npm run test:e2e`: verified.

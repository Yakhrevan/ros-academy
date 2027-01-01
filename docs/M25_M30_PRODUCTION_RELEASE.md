# M25–M30: Fleet Management, AI Research, Physical Safety Gate & Production Release

**Branch:** `feature/m25-m30-production-release`  
**Routes:** `#/fleet`, `#/research`

---

## Summary of Milestones
- **M25 Fleet Management (`src/features/fleet/orbitFleet.ts`, `#/fleet`):**
  - ORBIT Fleet v2.0.0 nearest-available task allocation, battery threshold enforcement, circular zone deadlock detection, and VDA 5050 order envelope generation.
- **M26 & M29 AI Robotics & Research (`src/features/research/aiRobotics.ts`, `#/research`):**
  - Sim-to-real transfer gap evaluator and optional GPU module hardware requirements (Isaac Lab / MJX / PyTorch CUDA).
- **M27 Real Robot Integration (`src/features/hardware/physicalSafetyGate.ts`):**
  - Explicit operator authorization gate requiring operator ID, verified hardware E-Stop, clear test zone, bounded watchdog (`1–500 ms`), and live native ROS 2 agent connection.
- **M28 Cross-Platform Applications:**
  - Offline PWA (`manifest.webmanifest`, `offline-worker.js`) + local Ubuntu/Raspberry Pi ROS 2 agent (`runtime/ros2_agent/`).
- **M30 Production Release:**
  - All 13 Academy pillars (`Learn`, `Code`, `Sim`, `Design`, `Control`, `Hardware`, `Diagnostics`, `Industry`, `Fleet`, `AI`, `Research`, `Projects`, `Assessment`) are `active` with lazy-loaded bundles under the 165 KiB gzip startup budget.

## Verification
- `python3 -m unittest discover -s runtime/ros2_agent -v`: **3/3 tests passed**.
- `npm test`: **50/50 test files, 249/249 tests passed**.
- `npm run build`: **Passed**.
- `PLAYWRIGHT_PRODUCTION=1 npm run test:e2e`: **52/52 passed**.

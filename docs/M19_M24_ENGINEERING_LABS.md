# M19–M24: Control, SLAM, Embedded, Industrial, Diagnostics & LYRA AI Tutor

**Branch:** `feature/m19-m24-engineering-labs`  
**Routes:** `#/engineering`, `#/diagnostics`, `#/ai-tutor`

---

## Summary
- **M19 Control Systems Lab (`src/simulators/controlLab.ts`):** Closed-loop discrete PID step response with conditional anti-windup and load disturbance.
- **M20 Navigation & SLAM (`src/simulators/slamNavLab.ts`):** Landmark range/bearing innovation residual solver and DWA velocity obstacle-clearance evaluator.
- **M21 Embedded Systems Lab (`src/features/labs/embeddedLab.ts`):** SocketCAN motor telemetry frame decoder and deterministic MCU command watchdog / E-Stop state machine.
- **M22 Industrial Engineering (`src/features/industry/industrialLabs.ts`):** BMS thermal/voltage/SoC monitor and independent E-Stop / STO / PLC / Safety-LiDAR interlocks.
- **M23 Robot Diagnostics (`src/features/diagnostics/rosDiagnostics.ts`, `#/diagnostics`):** Topic Hz, jitter, non-monotonic timestamp analyzer, and Markdown engineering report export.
- **M24 LYRA AI Tutor (`src/features/ai/lyraTutor.ts`, `#/ai-tutor`):** Bilingual (English & Tamil) grounded robotics tutor with lesson citations and strict execution safety guard.

## Verification
- `python3 -m unittest discover -s runtime/ros2_agent -v`
- `npm test` (including `src/features/labs/m19_m21.test.ts` and `src/features/ai/m22_m24.test.ts`)
- `npm run build`
- `PLAYWRIGHT_PRODUCTION=1 npm run test:e2e`

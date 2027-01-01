# M17 & M18: Advanced Simulation & Robot Design Studio

**Branch:** `feature/m17-m18-sim-and-design`  
**Routes:** `#/sim-studio`, `#/design`

---

## M17: Advanced Simulation (`src/simulators/advancedSim.ts`, `src/components/labs/AdvancedSimView.tsx`)
- Supports 8 robot platforms: `differential`, `skid-steer`, `tricycle`, `ackermann`, `mecanum`, `omni-3`, `swerve`, `forklift-amr`.
- Deterministic seeded PRNG (`mulberry32`) for Gaussian odometry noise, wheel slip ratio, and fault injection (`encoder-stall`, `lidar-dropout`, `steering-bias`).
- Trajectory recording and JSON trace export with identical replay for the same seed and configuration.

## M18: Robot Design Studio (`src/features/design/urdfBuilder.ts`, `src/components/design/RobotDesignStudioView.tsx`)
- Graphical URDF editor for rigid links (`box`, `cylinder`, `sphere`), automatic solid-body inertia tensor calculation ($I_{xx}, I_{yy}, I_{zz}$), joints (`fixed`, `revolute`, `continuous`, `prismatic`), and sensors (`lidar-2d`, `imu`, `rgbd-camera`).
- Live TF tree validator detecting missing `base_link`, non-positive mass, cycles, and orphan links.
- One-click URDF XML copy and `.urdf` file export.

## Verification
- `python3 -m unittest discover -s runtime/ros2_agent -v`
- `npm test` (including `src/simulators/advancedSim.test.ts` and `src/features/design/urdfBuilder.test.ts`)
- `npm run build`
- `PLAYWRIGHT_PRODUCTION=1 npm run test:e2e`

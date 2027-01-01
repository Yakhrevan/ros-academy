# M15: Engineering IDE (ROS 2 Package & Code Studio)

**Branch:** `feature/m15-engineering-ide`  
**Route:** `#/ide` (linked from **Academy Code** pillar and workspace sidebar)

---

## 1. Implementation Scope
- **ROS 2 Package Workspace Templates (`src/features/ide/workspaceTemplates.ts`):**
  - Multi-file `diff_drive_controller` ROS 2 Humble/Jazzy package (`package.xml`, `CMakeLists.txt`, `src/diff_drive_node.cpp`, `scripts/odom_publisher.py`, `launch/sim_bringup.launch.py`, `urdf/amr_robot.urdf.xacro`).
- **Static ROS 2 Validator (`src/features/ide/ideValidator.ts`):**
  - Validates REP-149 `package.xml`, `CMakeLists.txt` (`ament_cmake`, `ament_package()`), C++/Python lifecycle shutdown, launch file `generate_launch_description()`, and URDF/Xacro `<robot>`/`<link>` structure.
  - Explicitly distinguishes **Browser Static Analysis** from native `colcon build --symlink-install` execution.
- **Split-Pane IDE UI (`src/components/ide/EngineeringIdeView.tsx`):**
  - Lazy-loaded `#/ide` view with workspace file explorer, new file creation, line-numbered Tab-indented code editor, `localStorage` persistence, JSON workspace export, and clickable diagnostic line jumps.

---

## 2. Automated Verification
- `npm test` (including `src/features/ide/ideValidator.test.ts` and `src/math/mathEngine.test.ts`)
- `npm run build`
- `PLAYWRIGHT_PRODUCTION=1 npm run test:e2e`

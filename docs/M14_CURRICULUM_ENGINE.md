# M14: Full-Fledged Robotics Curriculum Engine

**Branch:** `feature/m14-curriculum-engine`  
**Published Lessons:** `47` (up from `22`)

---

## 1. Implementation Scope
- **Extended Lesson Schema (`src/types/lesson.ts`):**
  - Added optional university-grade fields (`prerequisites`, `derivations`, `pythonExample`, `cppExample`, `experiment`, `troubleshooting`, `references`) while preserving 100% compatibility with M0–M10 lessons.
- **Professional Curriculum Integration (`src/data/professionalCurriculum.ts`):**
  - Integrated 20 engineering lessons from M8 (`git-review`, `python-validation`, `cpp-boundaries`, `ros2-package-layout`, `executor-callbacks`, `dds-qos-mismatch`, `tf2-static-dynamic`, `urdf-xacro-inertia`, `ros2-control-interfaces`, `nav2-costmaps`, `micro-ros-mcu`, `safety-hazard-evidence`, `robot-release-evidence`, etc.).
- **University-Grade Robotics Modules (`src/data/universityCurriculum.ts`):**
  - Added 5 deep technical lessons with mathematical derivations, `rclpy` + `rclcpp` code tabs, practical experiments, troubleshooting matrices, and grounded references:
    - `math-se3-transforms` (SE(3), SO(3), Quaternions)
    - `control-pid-tuning` (Discrete PID, anti-windup, 2nd-order damping)
    - `manipulation-kinematics-moveit2` (Planar FK/IK, Jacobians, singularities, MoveIt 2)
    - `perception-kalman-fusion` (Kalman filter predict/update, `robot_localization` EKF)
    - `aerial-uav-ros2` (Quadrotor dynamics, ENU↔NED, PX4 offboard failsafe)
- **Rich Lesson Renderer (`src/components/learning/LessonRichSections.tsx`):**
  - Lazy-loaded component rendering mathematical derivations, Python/C++ language tabs, practical experiment setup/expected/measured blocks, troubleshooting tables, and official references.

---

## 2. Automated Verification
- `npm test`: **39/39 test files, 182/182 tests passed**.
- `npm run build`: **Passed** (`167,897 / 168,960` gzip startup bytes; 23 offline files).
- `PLAYWRIGHT_PRODUCTION=1 npm run test:e2e`: **49/49 passed**.

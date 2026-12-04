# M4 — Practical ROS 2 Labs V1

## Scope

Nine deterministic, interactive browser exercises at `#/labs` with validated shareable detail routes:
publisher/subscriber topic and type matching; offered/requested reliability; AddTwoInts service;
action goal/feedback/cancel states; typed parameter validation; planar TF2 transform; fixed/revolute
URDF joint geometry and limits; occupancy-grid observation and four-connected shortest-path planning;
ROS graph diagnosis. Each lab has a mission, editable controls, explicit run, result trace, retry/reset,
and ROS 2 Humble reference commands. The AMR integration exercise combines five lab passes.

## Boundaries

- This is an educational model, not a ROS runtime, DDS implementation, URDF parser, Nav2 stack,
  physics engine, or SLAM estimator. The navigation model reveals one simulated unknown corridor;
  it does not estimate poses, build a map from sensor data, or control a robot.
- Reference commands require an appropriate external ROS environment. No command is executed.
- Progress is session-only while the workspace is mounted; reload or leaving the workspace resets it.
  M0–M3 storage, course completion, mastery and XP are deliberately untouched.
- No new packages, credentials, remote services, or deployment.

## Verification

Run `npm ci`, `npm test`, `npm run build`, and `npm run test:e2e` with Chromium installed.
New tests cover all nine models, invalid configurations, shortest-path safety, route round-trips,
explicit submission and retry, progress isolation, browser back/reload, and 320/375/768px layouts.
Existing regression suite must pass. CI results must be checked before merging.

## Future work (not implemented in V1)

Actual ROS 2/Gazebo exercises, richer visualizations, multi-joint URDF editing, sensor-driven SLAM,
and persistent practical assessment require separate design and validation.

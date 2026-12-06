# M5 Advanced Robotics Simulation

## Iteration acceptance

- [x] M5.1: deterministic ideal differential-drive velocity, pose, and trajectory; browser input, reset, keyboard and mobile coverage in PR #22.
- [x] M5.2: virtual encoder ticks and estimated odometry vs ideal pose; signed reverse ticks, bounded inputs, error readout, keyboard and mobile end-to-end regression. PR #23 merged and main CI passed.
- [ ] Differential-drive feedback (PID is in separate PR #24).
- [ ] M5.4: deterministic path tracking; verify exact draft PR checks.
- [ ] M5.3: one-wheel speed feedback vs open loop with a fixed-step plant, bounded PID and load rejection; verify exact PR checks.
- [ ] Differential-drive path tracking using pose and heading error.
- [ ] Mecanum and Ackermann kinematics examples.
- [ ] Virtual IMU, LiDAR and ultrasonic sensing, collision and occupancy modelling.
- [ ] A* and Dijkstra comparisons, and integrated navigation exercises.

## M5.2 model boundary

Per-wheel cumulative angle is sampled at 41 deterministic times and rounded to the nearest signed whole tick (ties away from zero). Consecutive count differences are converted into wheel displacements, then integrated as constant-curvature segments. The ideal no-slip analytic trajectory stays unchanged as a reference. The plot uses a common auto-scaled coordinate frame for both traces; position error is Euclidean distance and heading is unwrapped. Sampling, quantization and path integration are separate from real sensor calibration, slip, noise, timing jitter or feedback; none of those are simulated here.

The lab does not run ROS, contact a device, or record progress, grades or XP.

## M5.4 model boundary

A differential-drive geometric controller follows a fixed ordered set of waypoint positions using 50 ms kinematic steps. Waypoints are accepted within 0.06 m; completion or hitting the 40 s budget zeros both wheel commands. The reported peak cross-track error is perpendicular distance from the robot center to the line supporting the active route segment (not distance along the route; a zero-length segment falls back to point distance); heading error is to the active waypoint, not a requested final orientation. This ideal no-slip controller does not perform obstacle detection, planning, or runtime ROS integration.
## M5.3 model boundary

A first-order wheel drives toward its load-adjusted equilibrium with a 0.35 s time constant. The 50 ms sample uses exact first-order decay. Both runs share the same feedforward, plant and step load; PID adds feedback with derivative-on-measurement and conditional integration under saturation. Effort is normalized to [0, 1]. This is not a motor electrical model, real-time controller or hardware tuning recipe.

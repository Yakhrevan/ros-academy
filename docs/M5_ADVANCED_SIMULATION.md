# M5 Advanced Robotics Simulation

## Iteration acceptance

- [x] M5.1: deterministic ideal differential-drive velocity, pose, and trajectory; browser input, reset, keyboard and mobile coverage in PR #22.
- [ ] M5.2: virtual encoder ticks and estimated odometry vs ideal pose; signed reverse ticks, bounded inputs, error readout, keyboard and mobile end-to-end regression. Source implementation is in review; check the PR's exact CI before marking complete.
- [ ] Differential-drive feedback and path tracking (including bounded PID).
- [ ] Mecanum and Ackermann kinematics examples.
- [ ] Virtual IMU, LiDAR and ultrasonic sensing, collision and occupancy modelling.
- [ ] A* and Dijkstra comparisons, and integrated navigation exercises.

## M5.2 model boundary

Per-wheel cumulative angle is sampled at 41 deterministic times and rounded to the nearest signed whole tick (ties away from zero). Consecutive count differences are converted into wheel displacements, then integrated as constant-curvature segments. The ideal no-slip analytic trajectory stays unchanged as a reference. The plot uses a common auto-scaled coordinate frame for both traces; position error is Euclidean distance and heading is unwrapped. Sampling, quantization and path integration are separate from real sensor calibration, slip, noise, timing jitter or feedback; none of those are simulated here.

The lab does not run ROS, contact a device, or record progress, grades or XP.

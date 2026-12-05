# M5.5 Mecanum drive kinematics

The symmetric four-wheel model assumes an X roller layout. It lists wheels in front-left, front-right, rear-left, rear-right order, with robot-body +x forward, +y left, and positive yaw counterclockwise. See the [WPILib kinematics reference](https://docs.wpilib.org/en/latest/docs/software/kinematics-and-odometry/mecanum-drive-kinematics.html) for coordinate conventions.

The simulation converts a chassis command to wheel angular velocities (wheel radius 0.05 m), uniformly scales all four channels at 12 rad/s, applies forward kinematics to recover the realized twist, and integrates a two-second ideal pose. Pure left strafe gives FL/RR negative and FR/RL positive; pure counterclockwise yaw makes left wheels negative and right wheels positive. Positive wheel signs here are normalized to forward traction, not electrical wiring conventions.

Acceptance: pure forward, strafe and yaw checks; mixed signed round trips; uniform saturation; bounded inputs; mobile and keyboard browser exercise; no change to M4 progress or historical learner data. Check the exact draft CI for hosted verification. This is kinematics only: no dynamics, slip, load model, physical control or ROS integration.

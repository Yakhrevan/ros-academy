# M5.8: Virtual yaw gyro drift

This exercise models a stationary or constant-rate planar turn. Starting at zero yaw, the gyro measures the true signed rate plus a fixed bias; the estimate integrates that measured rate in 0.125 s steps. Ground truth uses true rate × elapsed time. Drift is estimated yaw minus true yaw: at zero true rotation and +2°/s bias, the estimate gains +12° in 6 s. Negative bias or rotation is allowed. The browser displays unwrapped degrees so drift does not appear to disappear at ±180°.

The [ROS 2 Imu definition](https://github.com/ros2/common_interfaces/blob/jazzy/sensor_msgs/msg/Imu.msg) uses rad/s for angular velocity. Here, degrees are a teaching choice, and this one-axis lab does not publish a ROS message. It omits acceleration, sensor fusion, time jitter, noise, temperature and calibration.

The lab is a session-only simulation with no learner progress, XP, score, or storage updates.

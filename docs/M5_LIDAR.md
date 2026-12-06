# M5.7: Ideal 2D LiDAR

The browser casts 13 unit rays from the origin, at bearings −90° through +90° inclusive in 15° steps. World angle is sensor heading plus local bearing. The [ROS 2 LaserScan definition](https://github.com/ros2/common_interfaces/blob/jazzy/sensor_msgs/msg/LaserScan.msg) provides the forward +X and counterclockwise angular convention. This lab does not publish the message; it uses degrees for the UI.

The nearest intersection with a closed, axis-aligned rectangular obstacle wins. A hit at the selected max range counts as a return; a no-return is represented separately as null and drawn to that limit with a dashed line. The circular range guide is not an obstacle. Near and far crates demonstrate occlusion; Empty floor shows all no-returns. There is no minimum blind range, sensor motion, noise, intensity, reflections, transparent material, occupancy update, or hardware calibration.

The model and lab are independent of prior review branches. No learner progress, score, or saved settings change.

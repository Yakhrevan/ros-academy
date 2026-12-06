# M5.11: Build an occupancy grid

This lab starts with 45 unknown cells. Each ideal scan casts four axis-aligned rays from a known map position. Each ray visits up to four cells, marking visited open cells free and stopping at the first occupied cell or at the map boundary. The west scan does not see behind the obstacle; scanning from the east can reveal some of those unknown cells. Reset discards only this exercise's observations.

The map is row-major and uses three labels, inspired by the [ROS 2 OccupancyGrid message](https://github.com/ros2/common_interfaces/blob/jazzy/nav_msgs/msg/OccupancyGrid.msg). It does not emit ROS messages or use occupancy probabilities, pose estimation, noisy measurements, or physical sensors. This differs from the M4 planning exercise, which takes a prebuilt map rather than making one from observations. Learner data, lab progress and XP are unchanged.

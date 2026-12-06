# M5.9: Virtual ultrasonic range

One reading is valid somewhere inside the selected cone. A point is eligible if its absolute bearing is at most half the full cone width and its range is within the inclusive min/max limits. The nearest eligible return wins. The receiver only shows distance, never the chosen target bearing. This matches the cone concept in the [ROS 2 Range message](https://github.com/ros2/common_interfaces/blob/jazzy/sensor_msgs/msg/Range.msg); this lab does not publish a message.

For an eligible reflector at range d, round-trip echo time is 2d / 343 seconds with the model's fixed sound speed of 343 m/s. The time window equals the maximum range's round-trip time; an echo exactly at the limit remains a hit. No return is shown separately from a distance. The simulation ignores reflectors closer than 0.20 m, and a too-close point does not block farther points in this simplified model. It also omits absorption, reflection angles, multipath, crosstalk, and temperature effects.

The browser controls do not alter progress, scores, XP or storage. No hardware or ROS runtime is exercised.

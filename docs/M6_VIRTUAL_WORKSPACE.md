# M6: Virtual ROS 2 Development Workspace

Enter through the academy sidebar or `#/workspace`. All panels share one non-persistent browser session.

| Roadmap requirement | Workspace implementation |
| --- | --- |
| Interactive graph and node management | Toggle four fixed nodes and inspect live publisher/subscriber endpoints |
| Topic inspection and pub/sub | Inspect message types and sample payloads; publish virtual Twist and compare subscriber reliability |
| Services, actions and parameters | Trigger pose reset; send, step and cancel a dock goal; validate and change speed limits |
| TF and RViz-inspired view | Read available edges and inspect odometry, heading, frame overlay and sample scan |
| Launch and URDF/Xacro editors | Apply safe JSON node selections; inspect XML and links/joints and distinguish unexpanded Xacro |
| CLI and package exercises | Run only documented commands and generate a minimal ament_cmake package manifest and build file |

Reference the real [ROS 2 Humble CLI tutorials](https://github.com/ros2/ros2_documentation/blob/humble/source/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Topics/Understanding-ROS2-Topics.rst) and [launch tutorials](https://github.com/ros2/ros2_documentation/blob/humble/source/Tutorials/Intermediate/Launch/Launch-Main.rst). This workspace does not launch ROS, run commands in a shell, load external XML, expand Xacro, contact DDS or operate a robot. Some virtual CLI forms deliberately omit required real-CLI arguments. The odometry integration and dock goal are teaching models; no collision, kinematic or physical acceptance is implied. Configuration and terminal state never write learner records.

Verify locked install, unit and browser suites, production assets, keyboard operation and narrow layouts before publication.

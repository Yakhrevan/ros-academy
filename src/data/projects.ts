import { expandedProjects } from './expandedProjects';

export type ProjectStep = {
  id: string;
  title: string;
  goal: string;
  inspectCommands: readonly string[];
  expectedEvidence: string;
};

export type AcademyProject = {
  id: string;
  icon: string;
  level: string;
  title: string;
  desc: string;
  prerequisites: readonly string[];
  deliverable: string;
  steps: readonly ProjectStep[];
};

export const projects: readonly AcademyProject[] = [
  {
    id: 'diff-drive', icon: '🛞', level: 'STARTER', title: 'Differential-drive robot',
    desc: 'Build a URDF robot, publish cmd_vel, inspect odometry and visualize TF2.',
    prerequisites: ['linux-files', 'ros-nodes', 'tf2'],
    deliverable: 'A simulation-ready differential-drive model with verified command, odometry and frame paths.',
    steps: [
      { id: 'model', title: 'Model base and wheels', goal: 'Create a URDF/Xacro description with chassis, left/right wheels and joint origins.', inspectCommands: ['ros2 run xacro xacro robot.urdf.xacro > robot.urdf', 'check_urdf robot.urdf'], expectedEvidence: 'A valid URDF with the expected links, joints and no parser errors.' },
      { id: 'odometry', title: 'Simulate encoders and odometry', goal: 'Launch a simulated controller, examine joint state and odometry messages and check frame consistency.', inspectCommands: ['ros2 topic list', 'ros2 topic echo /odom --once', 'ros2 run tf2_ros tf2_echo odom base_link'], expectedEvidence: 'Consistent timestamps, plausible wheel movement and a connected odom → base_link transform.' },
      { id: 'velocity', title: 'Test velocity commands', goal: 'In a safe simulation, verify that cmd_vel changes the robot trajectory and that STOP halts motion.', inspectCommands: ['ros2 topic info /cmd_vel --verbose', 'ros2 topic echo /cmd_vel --once'], expectedEvidence: 'Recorded commanded velocity, observed movement and a demonstrated simulated stop.' },
    ],
  },
  {
    id: 'warehouse-amr', icon: '🗺️', level: 'ADVANCED', title: 'Warehouse AMR',
    desc: 'Combine LiDAR, SLAM, localization, costmaps and Nav2 navigation.',
    prerequisites: ['ros-nodes', 'tf2', 'nav2'],
    deliverable: 'A repeatable navigation scenario with a map, localization, goal execution and recovery observations.',
    steps: [
      { id: 'sensors', title: 'Bring up sensor topics', goal: 'Inspect simulated laser scans, odometry and coordinate frames before starting navigation.', inspectCommands: ['ros2 topic hz /scan', 'ros2 topic echo /odom --once', 'ros2 run tf2_ros tf2_echo odom base_link'], expectedEvidence: 'Stable scan/odometry streams and valid TF connectivity.' },
      { id: 'map', title: 'Build and save a map', goal: 'Run SLAM in simulation, inspect coverage and save a reproducible map.', inspectCommands: ['ros2 topic list | grep map', 'ros2 topic info /map --verbose'], expectedEvidence: 'A saved occupancy map, metadata and a documented origin/resolution.' },
      { id: 'navigation', title: 'Navigate with obstacle recovery', goal: 'Send a simulated navigation goal, inspect plan/controller behavior and observe an obstacle recovery.', inspectCommands: ['ros2 action list', 'ros2 topic echo /plan --once'], expectedEvidence: 'A goal result plus telemetry or logs showing how blocked navigation was handled.' },
    ],
  },
  {
    id: 'embedded-bridge', icon: '🔌', level: 'HARDWARE', title: 'Embedded motor bridge',
    desc: 'Connect an MCU-based motor controller to a ROS 2 hardware interface.',
    prerequisites: ['linux-hardware-interfaces', 'ros-nodes', 'embedded'],
    deliverable: 'A documented interface design and simulator/bench-test evidence for fault-safe motor communication.',
    steps: [
      { id: 'interfaces', title: 'Define command/state interfaces', goal: 'Document units, ranges, status values, sequence numbers, telemetry and the ROS hardware interface contract.', inspectCommands: ['ros2 topic list', 'ros2 control list_hardware_interfaces'], expectedEvidence: 'A versioned protocol/interface table and a validated read-only status path.' },
      { id: 'watchdog', title: 'Add timeouts and watchdog', goal: 'Simulate missing commands or link loss and verify the controller transitions to a safe state.', inspectCommands: ['ros2 topic hz /joint_states', 'ros2 topic echo /diagnostics --once'], expectedEvidence: 'Documented timeout, safe-stop behavior and observable diagnostic state.' },
      { id: 'faults', title: 'Test under fault conditions', goal: 'Use a mock interface or wheels-raised bench procedure with a physical E-stop; never treat browser output as hardware safety validation.', inspectCommands: ['ros2 topic echo /diagnostics --once'], expectedEvidence: 'Fault-injection notes, recovery criteria and a verified manual stop procedure.' },
    ],
  },
  {
    id: 'drone-telemetry', icon: '🚁', level: 'SPECIALIZATION', title: 'Drone telemetry pipeline',
    desc: 'Understand sensor fusion, state estimation, command paths and failsafe design.',
    prerequisites: ['ros-nodes', 'qos', 'tf2'],
    deliverable: 'A simulated telemetry flow and documented lost-link/failsafe state transitions.',
    steps: [
      { id: 'imu', title: 'Inspect IMU and odometry', goal: 'Identify timestamps, frames, QoS and expected sensor fusion inputs.', inspectCommands: ['ros2 topic list', 'ros2 topic info /imu/data --verbose'], expectedEvidence: 'A diagram connecting sensor topics to a state estimator.' },
      { id: 'commands', title: 'Trace control command flow', goal: 'Explain how the simulated mission controller issues commands and receives feedback.', inspectCommands: ['ros2 action list', 'ros2 topic echo /odom --once'], expectedEvidence: 'A documented command/acknowledgment/telemetry sequence.' },
      { id: 'failsafe', title: 'Test lost-link behavior', goal: 'Inject a simulated command-link loss and document which controller owns safe recovery.', inspectCommands: ['ros2 topic echo /diagnostics --once'], expectedEvidence: 'A simulated fault trace showing a defined safe-state transition.' },
    ],
  },
  ...expandedProjects,
];

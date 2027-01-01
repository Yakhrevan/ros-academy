import type { Lesson } from '../types/lesson';

export const universityLessons: Lesson[] = [
  {
    id: 'math-se3-transforms',
    title: 'Rigid body transforms: SE(3), rotation matrices & quaternions',
    description: 'Master 3D coordinate frames, homogeneous transformations, Euler gimbal lock, and unit quaternion composition in ROS 2 TF2.',
    level: 'Intermediate',
    icon: '📐',
    phase: 'Simulation & Modeling',
    duration: '50 min',
    prerequisites: ['tf2', 'python'],
    objectives: [
      'Construct SE(3) homogeneous transformation matrices from R ∈ SO(3) and p ∈ ℝ³',
      'Explain why unit quaternions avoid gimbal lock compared to Euler RPY',
      'Compose and invert parent-to-child frame transforms in TF2',
    ],
    explanation:
      'Every robot sensor and link lives in a 3D coordinate frame. A rigid body pose relative to a parent frame is represented by an element of the Special Euclidean group SE(3): a 3×3 orthogonal rotation matrix R (with RᵀR = I and det(R) = +1) and a 3×1 translation vector p. In ROS 2 geometry_msgs and TF2, orientations are stored as unit quaternions q = (w, x, y, z) with ||q|| = 1 to avoid Euler angle singularities (gimbal lock) and enable smooth SLERP interpolation.',
    derivations: [
      {
        title: 'SE(3) Homogeneous Matrix & Analytical Inverse',
        equation: 'T = [[R, p], [0, 1]] ∈ ℝ⁴ˣ⁴,   T⁻¹ = [[Rᵀ, -Rᵀp], [0, 1]]',
        explanation: 'Because R ∈ SO(3) is orthogonal, its inverse is simply its transpose Rᵀ, avoiding numerical 4×4 matrix inversion.',
      },
      {
        title: 'Unit Quaternion Norm Constraint',
        equation: 'q = cos(θ/2) + û sin(θ/2),   w² + x² + y² + z² = 1',
        explanation: 'Represents a rotation by angle θ around unit axis û. Always normalize quaternions after numerical integration.',
      },
    ],
    example: 'ros2 run tf2_ros static_transform_publisher --x 0.2 --y 0 --z 0.15 --yaw 0 --pitch 0 --roll 0 --frame-id base_link --child-frame-id laser',
    output: 'Publishes static transform base_link → laser on /tf_static with unit quaternion (0, 0, 0, 1).',
    pythonExample: `import math
from geometry_msgs.msg import TransformStamped

def make_planar_tf(parent: str, child: str, x: float, y: float, yaw: float) -> TransformStamped:
    t = TransformStamped()
    t.header.frame_id = parent
    t.child_frame_id = child
    t.transform.translation.x = x
    t.transform.translation.y = y
    t.transform.rotation.z = math.sin(yaw * 0.5)
    t.transform.rotation.w = math.cos(yaw * 0.5)
    return t`,
    cppExample: `#include <tf2/LinearMath/Quaternion.h>
#include <geometry_msgs/msg/transform_stamped.hpp>

geometry_msgs::msg::TransformStamped makePlanarTf(
    const std::string& parent, const std::string& child,
    double x, double y, double yaw) {
  geometry_msgs::msg::TransformStamped t;
  t.header.frame_id = parent;
  t.child_frame_id = child;
  t.transform.translation.x = x;
  t.transform.translation.y = y;
  tf2::Quaternion q;
  q.setRPY(0.0, 0.0, yaw);
  t.transform.rotation.x = q.x();
  t.transform.rotation.y = q.y();
  t.transform.rotation.z = q.z();
  t.transform.rotation.w = q.w();
  return t;
}`,
    experiment: {
      title: 'Verify SE(3) orthogonality & quaternion round-trip in Math Lab',
      setup: 'Open #/math → SE(3) & Quaternions, set Roll=15°, Pitch=-10°, Yaw=45°, Translation=(1.2, -0.4, 0.5).',
      expectedResult: 'Unit quaternion ||q|| = 1.0000 and RPY round-trip matches (15.0°, -10.0°, 45.0°).',
      measuredNote: 'Interactive solver in #/math computes exact IEEE-754 double-precision matrices.',
    },
    troubleshooting: [
      { symptom: 'TF2 ExtrapolationException in RViz2/Nav2', cause: 'Sensor timestamp is newer than latest /tf buffer or clocks are unsynchronized.', fix: 'Verify use_sim_time consistency across all nodes and check NTP/chrony sync on hardware.' },
      { symptom: 'Invalid quaternion warning on /tf', cause: 'Unnormalized quaternion from manual YAML or uninitialized message.', fix: 'Normalize quaternion before publishing or use tf2::Quaternion::setRPY.' },
    ],
    references: [
      { label: 'REP 105: Coordinate Frames for Mobile Platforms', url: 'https://www.ros.org/reps/rep-0105.html' },
      { label: 'ROS 2 Humble TF2 Tutorials', url: 'https://docs.ros.org/en/humble/Tutorials/Intermediate/Tf2/Tf2-Main.html' },
    ],
    quiz: 'What is the analytical inverse of an SE(3) transform T = [[R, p], [0, 1]]?',
    options: ['[[R, -p], [0, 1]]', '[[Rᵀ, -Rᵀp], [0, 1]]', '[[-R, p], [0, 1]]', '[[R⁻¹, p], [0, 0]]'],
    answer: 1,
    why: 'Because R ∈ SO(3) is orthogonal, R⁻¹ = Rᵀ, and applying T⁻¹ to p yields -Rᵀp.',
    industrial: 'Every LiDAR scan, depth cloud, and manipulator end-effector pose in industrial AMRs and cells depends on exact SE(3) frame chains.',
  },
  {
    id: 'control-pid-tuning',
    title: 'Discrete PID control, anti-windup & step response analysis',
    description: 'Design, discretize, and tune closed-loop wheel velocity and joint position PID controllers with derivative filtering and anti-windup.',
    level: 'Intermediate',
    icon: '🎛️',
    phase: 'Hardware Integration',
    duration: '55 min',
    prerequisites: ['python', 'embedded'],
    objectives: [
      'Derive discrete PID with backward-Euler integral and derivative terms',
      'Prevent integrator windup under actuator saturation',
      'Relate damping ratio ζ and natural frequency ωₙ to overshoot and settling time',
    ],
    explanation:
      'Open-loop motor commands drift whenever battery voltage, payload mass, or floor friction changes. A closed-loop PID controller measures actual wheel or joint velocity via encoders and computes u(t) = Kp·e(t) + Ki·∫e(τ)dτ + Kd·de/dt. On real actuators with voltage/current limits, clamping u(t) without halting integration causes integral windup, leading to large overshoot and slow recovery.',
    derivations: [
      {
        title: 'Discrete PID with Clamping Anti-Windup',
        equation: 'u[k] = clip(Kp·e[k] + Ki·I[k] + Kd·(e[k] - e[k-1])/Δt, u_min, u_max)',
        explanation: 'Freeze or back-calculate I[k] whenever u[k] saturates and e[k] has the same sign as u[k].',
      },
      {
        title: 'Second-Order Damping & Overshoot',
        equation: 'ζ = c / (2√(mk)),   %OS = 100 · exp(-πζ / √(1 - ζ²))',
        explanation: 'For ζ < 1 (underdamped), overshoot grows exponentially as ζ approaches 0; ζ ≥ 1 eliminates overshoot.',
      },
    ],
    example: 'ros2 control list_controllers\nros2 topic echo /diff_drive_controller/cmd_vel_unstamped --once',
    output: 'Displays active ros2_control velocity/joint controllers and closed-loop command rates.',
    pythonExample: `class DiscretePID:
    def __init__(self, kp: float, ki: float, kd: float, u_min: float, u_max: float):
        self.kp, self.ki, self.kd = kp, ki, kd
        self.u_min, self.u_max = u_min, u_max
        self.integral = 0.0
        self.prev_err = 0.0

    def step(self, setpoint: float, measured: float, dt: float) -> float:
        err = setpoint - measured
        candidate_i = self.integral + err * dt
        deriv = (err - self.prev_err) / dt if dt > 0 else 0.0
        raw = self.kp * err + self.ki * candidate_i + self.kd * deriv
        clamped = max(self.u_min, min(self.u_max, raw))
        # Conditional integration anti-windup
        if raw == clamped or (err * raw <= 0):
            self.integral = candidate_i
        self.prev_err = err
        return clamped`,
    cppExample: `struct DiscretePID {
  double kp, ki, kd, u_min, u_max;
  double integral{0.0}, prev_err{0.0};

  double step(double setpoint, double measured, double dt) {
    const double err = setpoint - measured;
    const double candidate_i = integral + err * dt;
    const double deriv = (dt > 0.0) ? (err - prev_err) / dt : 0.0;
    const double raw = kp * err + ki * candidate_i + kd * deriv;
    const double clamped = std::clamp(raw, u_min, u_max);
    if (raw == clamped || (err * raw <= 0.0)) {
      integral = candidate_i;
    }
    prev_err = err;
    return clamped;
  }
};`,
    experiment: {
      title: 'Compare open-loop vs PID wheel-speed tracking under load disturbance',
      setup: 'Open #/labs → Wheel-Speed PID Lab and compare step response with Ki=0 vs tuned Ki and Kd.',
      expectedResult: 'Open-loop exhibits steady-state error under load; tuned PID tracks setpoint within 2% settling time.',
      measuredNote: 'Deterministic browser control simulation in M5; physical motor loops must run on MCU/real-time target.',
    },
    troubleshooting: [
      { symptom: 'High-frequency motor chatter / audible whine', cause: 'Derivative gain Kd amplifying quantized encoder velocity noise.', fix: 'Add a low-pass filter on the derivative term or compute velocity over a longer window.' },
      { symptom: 'Large overshoot after a long blocked-wheel stall', cause: 'Integral windup accumulated during actuator saturation.', fix: 'Implement conditional integration or back-calculation anti-windup.' },
    ],
    references: [
      { label: 'ros2_control Documentation (Humble)', url: 'https://control.ros.org/humble/doc/getting_started/getting_started.html' },
    ],
    quiz: 'What happens if an actuator saturates while a PID controller continues accumulating integral error?',
    options: ['Steady-state error becomes zero faster', 'Integral windup causes large overshoot and delayed recovery', 'Derivative kick disappears', 'The loop becomes open-loop'],
    answer: 1,
    why: 'Unbounded integral accumulation during saturation forces the actuator to stay saturated even after the error crosses zero.',
    industrial: 'Industrial servo drives and AMR wheel controllers rely on cascaded position/velocity/current PID loops with strict anti-windup and watchdog limits.',
  },
  {
    id: 'manipulation-kinematics-moveit2',
    title: 'Manipulator kinematics, Jacobians & MoveIt 2 motion planning',
    description: 'Connect forward/inverse kinematics, Jacobian singularities, URDF joint limits, and collision-aware OMPL planning in MoveIt 2.',
    level: 'Advanced',
    icon: '🦾',
    phase: 'Autonomous Robotics',
    duration: '60 min',
    prerequisites: ['math-se3-transforms', 'tf2'],
    objectives: [
      'Compute 2-link planar FK/IK and identify multiple elbow branches',
      'Detect kinematic singularities where det(J) = 0',
      'Explain how MoveIt 2 planning groups, collision matrices (ACM), and controllers interact',
    ],
    explanation:
      'Robotic manipulators map joint-space configurations q ∈ ℝⁿ to task-space end-effector poses x ∈ SE(3) via Forward Kinematics. Inverse Kinematics finds joint angles q for a desired pose, which may have multiple branches (elbow-up vs elbow-down) or no solution outside the workspace. The Jacobian J(q) = ∂x/∂q relates joint velocities to end-effector velocities (ẋ = J q̇) and joint torques to wrenches (τ = Jᵀ F). Near singularities where rank(J) drops, tiny Cartesian motions require unbounded joint velocities.',
    derivations: [
      {
        title: 'Differential Kinematics & Manipulability',
        equation: 'ẋ = J(q) q̇,   w(q) = √det(J(q) J(q)ᵀ)',
        explanation: 'When w(q) → 0, the arm loses degrees of freedom (e.g., full extension at θ₂ = 0) and IK velocity solvers diverge.',
      },
    ],
    example: 'ros2 launch moveit_resources_panda_moveit_config demo.launch.py\nros2 action list | grep move_group',
    output: 'Starts MoveIt 2 move_group node with /move_action and /execute_trajectory.',
    pythonExample: `import math

def planar_ik(l1: float, l2: float, x: float, y: float, elbow_up: bool = False):
    r2 = x * x + y * y
    cos_q2 = max(-1.0, min(1.0, (r2 - l1 * l1 - l2 * l2) / (2.0 * l1 * l2)))
    sin_q2 = math.sqrt(max(0.0, 1.0 - cos_q2 * cos_q2))
    q2 = math.atan2(-sin_q2 if elbow_up else sin_q2, cos_q2)
    q1 = math.atan2(y, x) - math.atan2(l2 * math.sin(q2), l1 + l2 * math.cos(q2))
    return q1, q2`,
    cppExample: `#include <cmath>
#include <utility>

std::pair<double, double> planarIk(double l1, double l2, double x, double y, bool elbow_up) {
  const double r2 = x * x + y * y;
  const double cos_q2 = std::clamp((r2 - l1 * l1 - l2 * l2) / (2.0 * l1 * l2), -1.0, 1.0);
  const double sin_q2 = std::sqrt(std::max(0.0, 1.0 - cos_q2 * cos_q2));
  const double q2 = std::atan2(elbow_up ? -sin_q2 : sin_q2, cos_q2);
  const double q1 = std::atan2(y, x) - std::atan2(l2 * std::sin(q2), l1 + l2 * std::cos(q2));
  return {q1, q2};
}`,
    experiment: {
      title: 'Inspect Jacobian singularity at θ₂ = 0° vs θ₂ = 90°',
      setup: 'Open #/math → Kinematics & Jacobian, set L₁=0.8m, L₂=0.6m, and slide θ₂ from 90° down to 0°.',
      expectedResult: 'det(J) drops smoothly to 0.0000 at θ₂ = 0° (full extension singularity).',
      measuredNote: 'Verified by unit test in src/math/mathEngine.test.ts.',
    },
    troubleshooting: [
      { symptom: 'MoveIt 2 fails with "Start state appears to be in collision"', cause: 'Missing self-collision entries in SRDF Allowed Collision Matrix (ACM) or noisy joint_states.', fix: 'Regenerate ACM in MoveIt Setup Assistant and verify collision mesh padding.' },
    ],
    references: [
      { label: 'MoveIt 2 Humble Documentation', url: 'https://moveit.picknik.ai/humble/index.html' },
    ],
    quiz: 'What happens physically and numerically when a manipulator approaches a kinematic singularity (det(J) → 0)?',
    options: ['End-effector speed doubles safely', 'Small Cartesian velocities demand huge joint velocities and a DOF is lost', 'Gravity compensation turns off', 'Joint limits expand'],
    answer: 1,
    why: 'Inverting J near det(J) = 0 produces unbounded joint velocity commands q̇ = J⁻¹ ẋ.',
    industrial: 'Pick-and-place cells, palletizers, and mobile manipulators use damped least-squares IK and MoveIt 2 collision checking to avoid singularities and cell impacts.',
  },
  {
    id: 'perception-kalman-fusion',
    title: 'Sensor fusion: Kalman filtering for odometry & IMU',
    description: 'Fuse noisy wheel odometry and IMU measurements using prediction-update cycles, covariance propagation, and robot_localization.',
    level: 'Advanced',
    icon: '📡',
    phase: 'Autonomous Robotics',
    duration: '50 min',
    prerequisites: ['nav2', 'math-se3-transforms'],
    objectives: [
      'Formulate predict and measurement update equations for a linear Kalman filter',
      'Balance process noise Q against measurement noise R',
      'Configure robot_localization EKF inputs for differential-drive AMRs',
    ],
    explanation:
      'Wheel encoders suffer from slip and quantization; IMUs drift over time. A Kalman filter combines a motion model (predict step, which increases uncertainty by Q) with sensor measurements (update step, which weights innovation by the Kalman gain K = P⁻/(P⁻ + R)). In ROS 2, the robot_localization package runs an Extended Kalman Filter (EKF) to fuse /odom and /imu/data into a smooth /odometry/filtered estimate and odom → base_link TF.',
    derivations: [
      {
        title: 'Scalar Kalman Gain & Posterior Covariance',
        equation: 'K = P⁻ / (P⁻ + R),   x̂ = x̂⁻ + K(z - x̂⁻),   P = (1 - K)P⁻',
        explanation: 'When sensor noise R is small relative to prior variance P⁻, K → 1 and the filter trusts the measurement z.',
      },
    ],
    example: 'ros2 launch robot_localization ekf.launch.py\nros2 topic echo /odometry/filtered --once',
    output: 'Publishes fused pose/twist with updated 6×6 covariance matrices.',
    pythonExample: `def kalman_update(prior_mean: float, prior_var: float, z: float, r: float):
    k = prior_var / (prior_var + r)
    post_mean = prior_mean + k * (z - prior_mean)
    post_var = (1.0 - k) * prior_var
    return post_mean, post_var, k`,
    cppExample: `struct KalmanState { double mean; double var; };

KalmanState kalmanUpdate(KalmanState prior, double z, double r) {
  const double k = prior.var / (prior.var + r);
  return {prior.mean + k * (z - prior.mean), (1.0 - k) * prior.var};
}`,
    experiment: {
      title: 'Tune Q/R ratio in Math Lab Kalman Filter',
      setup: 'Open #/math → Kalman & 2nd-Order Control and vary Measurement Noise R from 0.01 to 2.00.',
      expectedResult: 'Low R drives Kalman Gain K toward 1 (trusts sensor); high R keeps K small (trusts motion model).',
      measuredNote: 'Verified by kalman1DStep unit tests in src/math/mathEngine.test.ts.',
    },
    troubleshooting: [
      { symptom: 'EKF output jumps or diverges rapidly', cause: 'Two sensors publishing conflicting absolute poses or wrong covariance signs.', fix: 'Fuse velocities (vx, vyaw) from wheel odom and yaw rate from IMU rather than conflicting absolute x/y.' },
    ],
    references: [
      { label: 'robot_localization ROS 2 Docs', url: 'https://docs.ros.org/en/humble/p/robot_localization/' },
    ],
    quiz: 'If measurement noise R is much larger than prior variance P⁻, what does the Kalman gain K approach?',
    options: ['1 (fully trusts the measurement)', '0 (relies primarily on the prediction)', 'Infinity', '-1'],
    answer: 1,
    why: 'K = P⁻ / (P⁻ + R) → 0 as R → ∞, so noisy measurements receive very little weight.',
    industrial: 'Warehouse AMRs fuse encoder velocity, IMU angular rate, and LiDAR/visual localization to maintain smooth pose estimates across dock transitions.',
  },
  {
    id: 'aerial-uav-ros2',
    title: 'Aerial robotics: quadrotor dynamics & ROS 2 offboard control',
    description: 'Understand quadrotor thrust/attitude control, ENU vs NED frame conventions, and lost-link failsafe design.',
    level: 'Advanced',
    icon: '🚁',
    phase: 'Autonomous Robotics',
    duration: '45 min',
    prerequisites: ['math-se3-transforms', 'control-pid-tuning'],
    objectives: [
      'Convert between PX4 NED/FRD and ROS 2 REP-103 ENU/FLU coordinate frames',
      'Trace offboard velocity/trajectory setpoints and heartbeat requirements',
      'Design deterministic lost-link and low-battery failsafe transitions',
    ],
    explanation:
      'Unlike ground robots, quadrotors are underactuated 6-DOF vehicles that must tilt (roll/pitch) to accelerate horizontally. ROS 2 uses ENU (East-North-Up) world frames and FLU (Forward-Left-Up) body frames, whereas flight controllers like PX4 use NED (North-East-Down) and FRD. Offboard control requires a continuous setpoint heartbeat; if the companion computer stalls, the flight controller must immediately transition to Hold, Land, or RTL.',
    derivations: [
      {
        title: 'Hover Thrust Equilibrium',
        equation: '∑ᵢ Tᵢ = m · g,   Tᵢ = k_T · ωᵢ²',
        explanation: 'At hover, total upward rotor thrust balances gravity; differential rotor speeds generate roll, pitch, and yaw torques.',
      },
    ],
    example: 'ros2 topic hz /fmu/out/vehicle_odometry\nros2 topic echo /fmu/in/offboard_control_mode --once',
    output: 'Verifies companion-to-FMU micro-XRCE-DDS bridge rate and offboard heartbeat.',
    pythonExample: `# Frame conversion helper: ENU (x_e, y_n, z_u) -> NED (x_n, y_e, z_d)
def enu_to_ned(x_east: float, y_north: float, z_up: float):
    return (y_north, x_east, -z_up)`,
    cppExample: `#include <array>

std::array<double, 3> enuToNed(double x_east, double y_north, double z_up) {
  return {y_north, x_east, -z_up};
}`,
    experiment: {
      title: 'Audit ENU ↔ NED sign conventions and failsafe heartbeat',
      setup: 'Trace a +1.0 m North, +0.5 m Up ENU setpoint through enuToNed().',
      expectedResult: 'NED target equals (+1.0 m North, 0.0 m East, -0.5 m Down).',
      measuredNote: 'Conceptual verification; physical UAV flight requires range safety, geofencing, and manual RC override.',
    },
    troubleshooting: [
      { symptom: 'UAV climbs or dives unexpectedly in offboard mode', cause: 'ENU +Z (up) sent directly to NED +Z (down) without sign inversion.', fix: 'Apply explicit ENU↔NED transforms at the bridge boundary and test in SITL first.' },
    ],
    references: [
      { label: 'PX4 ROS 2 User Guide', url: 'https://docs.px4.io/main/en/ros2/user_guide.html' },
    ],
    quiz: 'In PX4 NED coordinates compared to ROS 2 ENU, which axis is negated?',
    options: ['Only X', 'Only Y', 'Z (Up becomes Down) and X/Y are swapped', 'None; they are identical'],
    answer: 2,
    why: 'ENU is (East, North, Up) while NED is (North, East, Down), so X and Y swap and Z is negated.',
    industrial: 'Autonomous inspection drones require verified frame bridges, independent flight-controller failsafes, and SITL regression gates before field trials.',
  },
];

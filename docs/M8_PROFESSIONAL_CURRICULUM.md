# M8: Professional robotics curriculum

The eight learning paths expose 42 published lessons. Open **Learning Paths** for their full sequences or use **Search** to filter across paths. Each new lesson has a worked example, expected output, a practical task with evidence to check, a scored knowledge check, and an upstream reference. The roadmap suggests prerequisites but does not lock any lesson.

| Roadmap area | Where to learn and practise |
|---|---|
| Linux & Bash | Linux Fundamentals: shell, pipelines, processes, environment and diagnostics; retained 15 lessons and the virtual terminal |
| Git, GitHub and programming | Programming for Robotics: PR diff/CI review, Python validation, C++ ownership and capacity alongside the original Python lesson |
| ROS 2 and DDS/QoS | ROS 2 Core: node graph, services/actions, launch and parameters; ROS 2 Internals: endpoint compatibility and callback scheduling |
| Robotics math, kinematics & dynamics | Simulation & Modeling: planar transforms, angular wrap, differential drive, forces, and URDF/Xacro |
| Fusion, SLAM and Nav2 | Autonomous Robotics: uncertainty, loop closure and map/odom continuity, costmap/controller failure isolation |
| Manipulation, vision and controls | Autonomous Robotics: MoveIt 2 collision scene and camera calibration; Hardware Integration: embedded telemetry, sampled PID and ros2_control |
| Industrial engineering and safety | Industrial Engineering: workcell traceability, risk/evidence boundaries, test levels, and reproducible release/rollback gates |

## Verification boundaries

- Existing 22 lesson IDs, sections, completion keys, XP and notes are unchanged; only the catalogue and its totals grow.
- The Python finite-value example and C++17 bounded-array example are standalone. The ROS CLI snippets refer to separate disposable Humble or mock setups and use indicative fixture names.
- Browser labs model selected concepts. Neither the examples, tests nor risk review assess a physical robot or certify safety.
- Unit tests cover path counts, stable progress IDs, exercise contracts and an acyclic prerequisite graph. The browser regression navigates the Industrial Engineering path at 375 px, opens the evidence disclosure using a keyboard, and confirms legacy completion on the Linux path.

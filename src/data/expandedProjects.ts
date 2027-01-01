import type { AcademyProject } from './projects';
export const expandedProjects: readonly AcademyProject[] = [
  {
    "id": "mecanum-amr",
    "icon": "🧭",
    "level": "STARTER",
    "title": "Mecanum mobile robot",
    "desc": "A left-strafe request must reproduce positive lateral velocity without forward drift.",
    "prerequisites": [
      "ros-nodes",
      "tf2"
    ],
    "deliverable": "Reconstructed lateral speed 0.4 m/s, with forward and angular components below 0.001.",
    "steps": [
      {
        "id": "design",
        "title": "Define the frame and wheel order",
        "goal": "Document this project's assumptions: Four fixed wheel locations and an ideal X-roller layout; no traction limits in this fixture.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Body twist → X-roller inverse kinematics → measured twist."
      },
      {
        "id": "baseline",
        "title": "Verify a pure strafe",
        "goal": "Run the nominal fixture and record the measured behavior. A left-strafe request must reproduce positive lateral velocity without forward drift.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "Reconstructed lateral speed 0.4 m/s, with forward and angular components below 0.001."
      },
      {
        "id": "debug",
        "title": "Inject a reversed wheel sign",
        "goal": "An inverted wheel sign contaminates body velocity. Verify the message-to-wheel order.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. An inverted wheel sign contaminates body velocity. Verify the message-to-wheel order."
      }
    ]
  },
  {
    "id": "line-follower",
    "icon": "➰",
    "level": "STARTER",
    "title": "Line-following robot",
    "desc": "Estimate signed line error when at least one sensor sees the line.",
    "prerequisites": [
      "ros-nodes",
      "embedded"
    ],
    "deliverable": "Finite signed error on the nominal sample and null plus hold on total signal loss.",
    "steps": [
      {
        "id": "design",
        "title": "Model the sensor positions",
        "goal": "Document this project's assumptions: Five virtual sensors at unit spacing; no motor response model.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Reflectance sample → weighted centroid → steering intent."
      },
      {
        "id": "baseline",
        "title": "Estimate signed tracking error",
        "goal": "Run the nominal fixture and record the measured behavior. Estimate signed line error when at least one sensor sees the line.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "Finite signed error on the nominal sample and null plus hold on total signal loss."
      },
      {
        "id": "debug",
        "title": "Test the lost-line response",
        "goal": "All sensors lose the line. Don't treat zero signal as centered.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. All sensors lose the line. Don't treat zero signal as centered."
      }
    ]
  },
  {
    "id": "slam-navigation",
    "icon": "🗺️",
    "level": "ADVANCED",
    "title": "SLAM and navigation",
    "desc": "Project a landmark and compare residual against a known map point.",
    "prerequisites": [
      "ros-nodes",
      "tf2",
      "nav2"
    ],
    "deliverable": "Residual at most 0.05 m on the synchronized sample; stale-pose sample flagged.",
    "steps": [
      {
        "id": "design",
        "title": "Record frame and timestamp assumptions",
        "goal": "Document this project's assumptions: Pose and correspondence are known. This exercise checks consistency; it does not estimate SLAM poses.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Timestamped observation → map-frame projection → residual check."
      },
      {
        "id": "baseline",
        "title": "Project a landmark into the map",
        "goal": "Run the nominal fixture and record the measured behavior. Project a landmark and compare residual against a known map point.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "Residual at most 0.05 m on the synchronized sample; stale-pose sample flagged."
      },
      {
        "id": "debug",
        "title": "Debug stale-pose evidence",
        "goal": "Substitute a stale pose and investigate a larger residual.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. Substitute a stale pose and investigate a larger residual."
      }
    ]
  },
  {
    "id": "pick-place",
    "icon": "🦾",
    "level": "ADVANCED",
    "title": "Pick-and-place robotic arm",
    "desc": "Admit a target only inside the theoretical reach annulus.",
    "prerequisites": [
      "ros-nodes",
      "tf2"
    ],
    "deliverable": "A 0.40 m target passes reachability; 0.62 m is refused before planning.",
    "steps": [
      {
        "id": "design",
        "title": "Define links and reach envelope",
        "goal": "Document this project's assumptions: Planar 0.30 m + 0.25 m arm; no gripper, joint limits or collision geometry.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Target → two-link workspace test → planning gate."
      },
      {
        "id": "baseline",
        "title": "Check nominal target coordinates",
        "goal": "Run the nominal fixture and record the measured behavior. Admit a target only inside the theoretical reach annulus.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "A 0.40 m target passes reachability; 0.62 m is refused before planning."
      },
      {
        "id": "debug",
        "title": "Reject an unreachable target",
        "goal": "The requested point is outside maximum reach. Do not infer a valid grasp.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. The requested point is outside maximum reach. Do not infer a valid grasp."
      }
    ]
  },
  {
    "id": "multi-robot",
    "icon": "↔️",
    "level": "ADVANCED",
    "title": "Multi-robot coordination",
    "desc": "Never grant overlapping ownership of a shared aisle.",
    "prerequisites": [
      "ros-nodes",
      "qos"
    ],
    "deliverable": "Nominal slots both accepted; overlap delivers one grant and one hold.",
    "steps": [
      {
        "id": "design",
        "title": "Define corridor ownership",
        "goal": "Document this project's assumptions: One named aisle and a deterministic priority policy; no distributed consensus.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Robot requests → ordered reservation → grant/hold."
      },
      {
        "id": "baseline",
        "title": "Reserve distinct time slots",
        "goal": "Run the nominal fixture and record the measured behavior. Never grant overlapping ownership of a shared aisle.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "Nominal slots both accepted; overlap delivers one grant and one hold."
      },
      {
        "id": "debug",
        "title": "Replay a reservation conflict",
        "goal": "Two robots request overlapping time slots. Check which request is held.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. Two robots request overlapping time slots. Check which request is held."
      }
    ]
  },
  {
    "id": "fleet-management",
    "icon": "📡",
    "level": "ADVANCED",
    "title": "Robot fleet management",
    "desc": "Dispatch only to idle robots with sufficient battery and fresh heartbeats.",
    "prerequisites": [
      "ros-nodes",
      "qos"
    ],
    "deliverable": "Select the eligible baseline robot; defer dispatch when none qualify.",
    "steps": [
      {
        "id": "design",
        "title": "Normalize robot status reports",
        "goal": "Document this project's assumptions: Two virtual units; monotonic milliseconds, 1 second freshness and 25% minimum battery.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Robot reports → freshness filter → eligible queue."
      },
      {
        "id": "baseline",
        "title": "Evaluate dispatch eligibility",
        "goal": "Run the nominal fixture and record the measured behavior. Dispatch only to idle robots with sufficient battery and fresh heartbeats.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "Select the eligible baseline robot; defer dispatch when none qualify."
      },
      {
        "id": "debug",
        "title": "Recover after stale reports",
        "goal": "One report is stale; the other robot is below the battery gate.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. One report is stale; the other robot is below the battery gate."
      }
    ]
  },
  {
    "id": "industrial-safety",
    "icon": "🛡️",
    "level": "SPECIALIZATION",
    "title": "Industrial safety systems",
    "desc": "Uniquely display clear, interlock, stale and reset-required observations.",
    "prerequisites": [
      "ros-nodes",
      "embedded"
    ],
    "deliverable": "Classify the failed fixture as unknown/HOLD and never emit a motion command.",
    "steps": [
      {
        "id": "design",
        "title": "Document the observation boundary",
        "goal": "Document this project's assumptions: Read-only classroom trace, not safety-rated logic and not a protective circuit.",
        "inspectCommands": [
          "ros2 node list",
          "ros2 topic list"
        ],
        "expectedEvidence": "A component and interface diagram: Recorded status → supervisory indicator → operator review."
      },
      {
        "id": "baseline",
        "title": "Classify synthetic input records",
        "goal": "Run the nominal fixture and record the measured behavior. Uniquely display clear, interlock, stale and reset-required observations.",
        "inspectCommands": [
          "ros2 topic info /diagnostics"
        ],
        "expectedEvidence": "Classify the failed fixture as unknown/HOLD and never emit a motion command."
      },
      {
        "id": "debug",
        "title": "Review a stale-data incident",
        "goal": "A stale observation must never be displayed as a clearance signal.",
        "inspectCommands": [
          "ros2 topic echo /diagnostics --once"
        ],
        "expectedEvidence": "A fault trace showing the observed difference from baseline and a documented recovery check. A stale observation must never be displayed as a clearance signal."
      }
    ]
  }
];

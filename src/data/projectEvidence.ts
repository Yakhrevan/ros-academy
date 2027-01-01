export const projectEvidence = {
  "diff-drive": {
    "name": "Motion command integrity",
    "architecture": "Command → wheel-speed pair → planar odometry",
    "assumptions": "Ideal 50 mm radius wheels, fixed separation, no slip. Compare one virtual second.",
    "requirement": "Equal wheel speeds must move straight without turning.",
    "fault": "Unequal wheel speeds cause a heading error. Compare units and left/right commands.",
    "acceptance": "Verify zero yaw and travel within 1 mm of the 0.20 m straight-line reference."
  },
  "mecanum-amr": {
    "name": "Roller and axis convention",
    "architecture": "Body twist → X-roller inverse kinematics → measured twist",
    "assumptions": "Four fixed wheel locations and an ideal X-roller layout; no traction limits in this fixture.",
    "requirement": "A left-strafe request must reproduce positive lateral velocity without forward drift.",
    "fault": "An inverted wheel sign contaminates body velocity. Verify the message-to-wheel order.",
    "acceptance": "Reconstructed lateral speed 0.4 m/s, with forward and angular components below 0.001."
  },
  "warehouse-amr": {
    "name": "Warehouse aisle route",
    "architecture": "Occupancy snapshot → grid search → route receipt",
    "assumptions": "Known cell poses and a static grid with no controller dynamics.",
    "requirement": "Find a route through an observed free aisle; never enter unknown cells.",
    "fault": "The only connector is occupied. Compare the blocked and healthy occupancy snapshots.",
    "acceptance": "A four-neighbor path in the baseline; no path result and no motion request in the blocked fixture."
  },
  "line-follower": {
    "name": "Line reacquisition",
    "architecture": "Reflectance sample → weighted centroid → steering intent",
    "assumptions": "Five virtual sensors at unit spacing; no motor response model.",
    "requirement": "Estimate signed line error when at least one sensor sees the line.",
    "fault": "All sensors lose the line. Don't treat zero signal as centered.",
    "acceptance": "Finite signed error on the nominal sample and null plus hold on total signal loss."
  },
  "slam-navigation": {
    "name": "Scan alignment regression",
    "architecture": "Timestamped observation → map-frame projection → residual check",
    "assumptions": "Pose and correspondence are known. This exercise checks consistency; it does not estimate SLAM poses.",
    "requirement": "Project a landmark and compare residual against a known map point.",
    "fault": "Substitute a stale pose and investigate a larger residual.",
    "acceptance": "Residual at most 0.05 m on the synchronized sample; stale-pose sample flagged."
  },
  "pick-place": {
    "name": "Reachability before planning",
    "architecture": "Target → two-link workspace test → planning gate",
    "assumptions": "Planar 0.30 m + 0.25 m arm; no gripper, joint limits or collision geometry.",
    "requirement": "Admit a target only inside the theoretical reach annulus.",
    "fault": "The requested point is outside maximum reach. Do not infer a valid grasp.",
    "acceptance": "A 0.40 m target passes reachability; 0.62 m is refused before planning."
  },
  "multi-robot": {
    "name": "Shared aisle reservation",
    "architecture": "Robot requests → ordered reservation → grant/hold",
    "assumptions": "One named aisle and a deterministic priority policy; no distributed consensus.",
    "requirement": "Never grant overlapping ownership of a shared aisle.",
    "fault": "Two robots request overlapping time slots. Check which request is held.",
    "acceptance": "Nominal slots both accepted; overlap delivers one grant and one hold."
  },
  "fleet-management": {
    "name": "Dispatch eligibility",
    "architecture": "Robot reports → freshness filter → eligible queue",
    "assumptions": "Two virtual units; monotonic milliseconds, 1 second freshness and 25% minimum battery.",
    "requirement": "Dispatch only to idle robots with sufficient battery and fresh heartbeats.",
    "fault": "One report is stale; the other robot is below the battery gate.",
    "acceptance": "Select the eligible baseline robot; defer dispatch when none qualify."
  },
  "industrial-safety": {
    "name": "Fault evidence and restart conditions",
    "architecture": "Recorded status → supervisory indicator → operator review",
    "assumptions": "Read-only classroom trace, not safety-rated logic and not a protective circuit.",
    "requirement": "Uniquely display clear, interlock, stale and reset-required observations.",
    "fault": "A stale observation must never be displayed as a clearance signal.",
    "acceptance": "Classify the failed fixture as unknown/HOLD and never emit a motion command."
  },
  "embedded-bridge": {
    "name": "STM32 / ROS 2 telemetry bridge",
    "architecture": "Mock MCU frame → sequence/unit checks → ROS-side observation",
    "assumptions": "Pure host fixture; no serial port, MCU firmware, E-stop validation or physical movement.",
    "requirement": "Publish fresh, increasing-sequence RPM observations without silently changing units.",
    "fault": "A repeated sequence must be rejected; compare it with the last accepted frame.",
    "acceptance": "Accept the nominal sample with correct rad/s conversion; discard the duplicate."
  }
} as const;
export type EvidenceProject = keyof typeof projectEvidence;
export const hasEvidence = (id: string): id is EvidenceProject => Object.prototype.hasOwnProperty.call(projectEvidence,id);

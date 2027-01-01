import type { LabId } from '../simulators/practicalLabs';

export type Skill = {
  id: string;
  title: string;
  lessons: readonly string[];
  projectId: string;
  labId: LabId;
  deliverable: string;
};

export const skills = [
  { id: 'workspace', title: 'Linux and reproducibility', lessons: ['linux-files', 'linux-shell', 'linux-env-ros', 'git-review'], projectId: 'embedded-bridge', labId: 'debug',
    deliverable: 'Document the source revision, terminal setup and one verifiable startup check for an isolated fixture.' },
  { id: 'comms', title: 'ROS 2 communications', lessons: ['ros-nodes', 'services', 'qos', 'dds-endpoints'], projectId: 'embedded-bridge', labId: 'qos',
    deliverable: 'Record endpoint types and QoS, one working data path, and one deliberate mismatch with its diagnosis.' },
  { id: 'frames', title: 'Frames and motion', lessons: ['ros-nodes', 'tf2', 'robot-math-frames', 'robot-motion-models'], projectId: 'diff-drive', labId: 'tf2',
    deliverable: 'Compare a pose prediction with the browser simulation; include frame, units, assumptions and error.' },
  { id: 'navigation', title: 'Autonomous navigation', lessons: ['tf2', 'nav2', 'sensor-fusion', 'nav2-debug-order'], projectId: 'warehouse-amr', labId: 'navigation',
    deliverable: 'Capture clear and blocked routes from the same start and goal. Explain the observed failure layer.' },
  { id: 'integration', title: 'Embedded integration and validation', lessons: ['linux-hardware-interfaces', 'embedded', 'embedded-telemetry', 'robot-release-evidence'], projectId: 'embedded-bridge', labId: 'debug',
    deliverable: 'Include a nominal, stale and duplicate synthetic telemetry trace with an accepted/rejected decision for each.' },
] as const satisfies readonly Skill[];

export type CoachCase = {
  id: string;
  skill: typeof skills[number]['id'];
  kind: 'knowledge' | 'practical';
  title: string;
  fixture: string;
  question: string;
  options: readonly [string, string, string];
  answer: 0 | 1 | 2;
  feedback: string;
  hint: string;
};

export const coachCases: readonly CoachCase[] = [
  { id:'overlay-scope', skill:'workspace', kind:'knowledge', title:'Workspace overlays',
    fixture:'Terminal A sourced an overlay atop Humble. Terminal B is a new shell that only sourced Humble.',
    question:'Why can B see the system CLI but not the newly built package?',
    options:['Building installed the package in every shell','B did not source the workspace overlay','A and B have different package IDs by design'], answer:1,
    feedback:'Sourcing changes the environment of the current shell. Source the intended workspace overlay in B, then inspect the package prefix.',
    hint:'Separate files in the install space from discovery paths in one process environment.' },
  { id:'startup-trace', skill:'workspace', kind:'practical', title:'Select the failed startup boundary',
    fixture:'Synthetic trace: ROS_DISTRO=humble; ros2 pkg prefix reports package not found; overlay setup file exists; node list is empty.',
    question:'What is the next useful check before editing node settings?',
    options:['Change the DDS reliability policy','Rewrite the package callback','Source the intended overlay and re-check package prefix'], answer:2,
    feedback:'The package is not resolved in this environment. Establish install discovery before editing parameters or network settings.',
    hint:'Read the result from the earliest failing check, not the final symptom.' },
  { id:'service-or-action', skill:'comms', kind:'knowledge', title:'Services or actions',
    fixture:'An isolated simulator needs to execute a 30-second navigation request, publish periodic feedback and allow cancellation.',
    question:'Which ROS 2 abstraction matches all three needs?',
    options:['Action','Single transient-local topic','Synchronous get-parameter service'], answer:0,
    feedback:'An action models a goal with feedback, result and cancellation. A topic alone is not a goal protocol.',
    hint:'Think beyond sending a single command: what does the client need during execution?' },
  { id:'endpoint-trace', skill:'comms', kind:'practical', title:'Diagnose a silent scan topic',
    fixture:'/scan has matching types and participants. The publisher offers best effort; the subscriber requests reliable. Neither reports a received sample.',
    question:'Which change makes the stated reliability policies compatible while retaining the publisher?',
    options:['Increase subscriber history to 100','Request best effort on the subscriber','Rename the scan message frame'], answer:1,
    feedback:'A reliable request exceeds a best-effort offer. A matching reliability setting is one check; it does not prove delivery.',
    hint:'The writer offers a capability and the reader requests a minimum.' },
  { id:'frames-roles', skill:'frames', kind:'knowledge', title:'Frames in a mobile robot',
    fixture:'A simulated robot has map, odom, base_link and laser frames. A global correction arrives after a loop.',
    question:'Which transform conventionally absorbs a global correction while odometry stays continuous?',
    options:['base_link → laser','laser → base_link','map → odom'], answer:2,
    feedback:'The global estimate can shift map to odom; odom to base_link should remain locally continuous.',
    hint:'Which edge connects the global estimate to the continuous local frame?' },
  { id:'motion-fixture', skill:'frames', kind:'practical', title:'Predict the wheel trace',
    fixture:'Ideal simulated differential drive: r = 0.1 m, track = 0.5 m, left = 2 rad/s, right = 4 rad/s. No slip.',
    question:'What are forward speed and yaw rate?',
    options:['0.30 m/s and +0.40 rad/s','0.60 m/s and +0.20 rad/s','0.30 m/s and −0.40 rad/s'], answer:0,
    feedback:'The mean wheel-ground speed is 0.30 m/s; (0.4 − 0.2)/0.5 = +0.40 rad/s under the stated convention.',
    hint:'Convert each wheel from rad/s to m/s. Average for translation, then divide the right-minus-left difference by the track.' },
  { id:'map-or-localize', skill:'navigation', kind:'knowledge', title:'Map building or localization',
    fixture:'The simulated facility map is accurate and fixed, but the robot does not know its initial pose.',
    question:'Which task estimates pose without modifying the known map?',
    options:['Firmware flashing','Localization','Creating a new map from scratch'], answer:1,
    feedback:'Localization estimates pose relative to a known map. SLAM estimates both map and trajectory.',
    hint:'Identify which variable is known and which is still unknown.' },
  { id:'stale-costmap', skill:'navigation', kind:'practical', title:'Read the navigation trace',
    fixture:'A global path exists. The local costmap sensor observation is 2 s old; the configured limit is 0.5 s. A controller issues no command.',
    question:'What is the earliest supported diagnosis?',
    options:['The goal is mathematically unreachable','The global planner needs more iterations','The sensor observation exceeds the local freshness limit'], answer:2,
    feedback:'2 s exceeds 0.5 s. Check acquisition time, clock and transforms before changing the controller.',
    hint:'Compare the observation age to the explicitly stated acceptance threshold.' },
  { id:'ack-validity', skill:'integration', kind:'knowledge', title:'Receipt is not completion',
    fixture:'A mock controller replies with a request ID and status accepted; a completion event is not present yet.',
    question:'What can the supervisory software report now?',
    options:['Receipt/acceptance only','Physically completed','Guaranteed safe motion'], answer:0,
    feedback:'Acknowledgment is evidence of acceptance, not execution. The fixture does not evaluate physical motion or safety.',
    hint:'Distinguish a state transition that was observed from one that was expected later.' },
  { id:'telemetry-freshness', skill:'integration', kind:'practical', title:'Decide which synthetic telemetry to accept',
    fixture:'Last accepted sequence 8. Require a newer sequence and age ≤50 ms. Frames: #8 age 5 ms; #9 age 120 ms; #10 age 20 ms. All checksums valid.',
    question:'Which candidate meets both conditions?',
    options:['Only #8','Only #10','Both #9 and #10'], answer:1,
    feedback:'#8 is a duplicate, #9 is too old, and #10 satisfies both. Checksum validity is not a freshness or uniqueness guarantee.',
    hint:'Apply both the sequence and age conditions independently to each candidate.' },
];

export const interviews = [
  { id:'silent-topic', title:'ROS 2: the graph is visible, but scan is silent',
    prompt:'Walk an interviewer through what you would check in order and identify evidence for each step.',
    points:['Verify the exact topic, message type, namespace and endpoint presence.', 'Compare requested/offered QoS, especially reliability and durability.', 'If matched, check rate, timestamps, subscription execution and repeat with a controlled fixture.'] },
  { id:'pose-jump', title:'Navigation: the pose jumps when revisiting an aisle',
    prompt:'Explain when a global pose correction is normal and when it suggests that mapping matched the wrong place.',
    points:['Distinguish map → odom from odom → base_link.', 'Check scan/TF timing and independent landmark alignment before accepting the loop.', 'Reproduce on a recorded route and document the expected and actual correction.'] },
  { id:'release-evidence', title:'Integration: a robot release passed simulation',
    prompt:'Explain what you can claim, what is still unproven and what evidence you would preserve.',
    points:['Name the tested revision, config and test environment.', 'Separate simulation evidence from physical, deployment and safety qualification.', 'Describe the remaining gate, owner and rollback artifact.'] },
] as const;

type TutorRequest = { caseId: string };
export interface TutorHintProvider { hintFor(request: TutorRequest): string | null; }
export const localTutor: TutorHintProvider = {
  hintFor: ({ caseId }) => coachCases.find((entry) => entry.id === caseId)?.hint ?? null,
};

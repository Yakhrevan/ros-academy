export type Challenge = {
  id: string;
  title: string;
  level: string;
  icon: string;
  prompt: string;
  hint: string;
  explanation: string;
  relatedLessonId: string;
  kind: 'choice' | 'command';
  options?: readonly string[];
  correctIndex?: number;
  acceptedAnswers?: readonly string[];
};

export const challenges: readonly Challenge[] = [
  {
    id: 'match-concept', title: 'Match the concept', level: 'Beginner', icon: '🧩', kind: 'choice',
    prompt: 'A /scan message arrives. Which ROS 2 entity runs your sensor-processing code?',
    options: ['The topic name', 'A subscription callback in a node', 'The message type', 'The ROS_DOMAIN_ID'], correctIndex: 1,
    hint: 'A topic is a named communication channel, not an executable process.',
    explanation: 'The node owns a subscription; its callback processes compatible incoming messages when the executor schedules it.',
    relatedLessonId: 'ros-nodes',
  },
  {
    id: 'fill-command', title: 'Fill in the command', level: 'Beginner', icon: '⌨️', kind: 'command',
    prompt: 'Type the ROS 2 CLI command that prints messages arriving on /scan.',
    acceptedAnswers: ['ros2 topic echo /scan'], hint: 'Use ros2 topic and the echo subcommand.',
    explanation: 'ros2 topic echo /scan subscribes to and displays messages on that topic when a compatible publisher is available.',
    relatedLessonId: 'ros-nodes',
  },
  {
    id: 'debug-tf', title: 'Debugging detective', level: 'Intermediate', icon: '🔎', kind: 'choice',
    prompt: 'RViz reports that it cannot transform a LaserScan from laser to base_link. What should you inspect first?',
    options: ['Delete the ROS workspace', 'Increase the map resolution', 'Verify the laser → base_link TF chain and timestamps', 'Change the topic to /cmd_vel'], correctIndex: 2,
    hint: 'A frame connection and its timestamp must be valid before RViz can place the scan.',
    explanation: 'Check frame IDs, parent/child transforms and timestamps with TF2 tools before changing unrelated settings.',
    relatedLessonId: 'tf2',
  },
  {
    id: 'trace-flow', title: 'Trace the data flow', level: 'Core', icon: '🧠', kind: 'choice',
    prompt: 'Which is the conceptual path for a ROS 2 LaserScan message?',
    options: ['LiDAR publisher → /scan → subscriber callback', 'Topic → sensor → DDS package manager', 'Subscriber → /scan → publisher timer', 'RViz → filesystem → LiDAR driver'], correctIndex: 0,
    hint: 'A publisher sends data to a named topic; a compatible subscription receives it.',
    explanation: 'The LiDAR node publishes typed messages on /scan. A compatible subscriber then processes them via its callback.',
    relatedLessonId: 'ros-nodes',
  },
  {
    id: 'qos-compatibility', title: 'QoS compatibility', level: 'Advanced', icon: '🛰️', kind: 'choice',
    prompt: 'A publisher offers best-effort reliability. A subscriber requests reliable reliability. What can happen?',
    options: ['They always match', 'The subscriber automatically switches to TCP', 'They may fail to match because their QoS is incompatible', 'ROS 2 silently changes the message type'], correctIndex: 2,
    hint: 'Reliability uses requested/offered compatibility rules.',
    explanation: 'A reliable subscriber requires a reliability guarantee that a best-effort publisher does not offer.',
    relatedLessonId: 'qos',
  },
  {
    id: 'navigation-debug', title: 'Navigation challenge', level: 'Project', icon: '🗺️', kind: 'choice',
    prompt: 'A simulated Nav2 robot repeatedly fails to plan around obstacles. What is the best first investigation?',
    options: ['Disable all safety checks', 'Inspect localization, TF, obstacle sensor data and costmaps', 'Increase maximum speed', 'Delete the global planner'], correctIndex: 1,
    hint: 'Planning depends on position estimates and obstacle representations.',
    explanation: 'Verify that localization, transforms, scans and costmaps are valid before tuning the planner or controller.',
    relatedLessonId: 'nav2',
  },
];

export function gradeChallenge(challenge: Challenge, response: string | number): boolean {
  if (challenge.kind === 'choice') return typeof response === 'number' && response === challenge.correctIndex;
  if (typeof response !== 'string') return false;
  const normalize = (text: string) => text.trim().replace(/\s+/g, ' ');
  return challenge.acceptedAnswers?.some((answer) => normalize(answer) === normalize(response)) ?? false;
}

export type LabId = 'pubsub' | 'qos' | 'services' | 'actions' | 'parameters' | 'tf2' | 'urdf' | 'navigation' | 'debug';
export type Control = { key: string; label: string; options: readonly string[] };
export type Lab = { id: LabId; title: string; concept: string; goal: string; controls: Control[]; command: string };
export type Settings = Record<string, string>;
export type Result = { passed: boolean; summary: string; trace: string[]; grid?: string[] };
const control = (key: string, label: string, ...options: string[]): Control => ({ key, label, options });
export const labs: Lab[] = [
  { id: 'pubsub', title: 'Publisher and subscriber', concept: 'A subscription receives compatible messages on the same topic and message type.', goal: 'Deliver a String message on /chatter to the subscriber.', controls: [control('topic','Publisher topic','/status','/chatter'), control('type','Publisher message type','std_msgs/msg/Int32','std_msgs/msg/String')], command: 'ros2 topic pub --once /chatter std_msgs/msg/String "{data: hello}"\nros2 topic echo /chatter std_msgs/msg/String' },
  { id: 'qos', title: 'QoS compatibility', concept: 'A reliable subscriber requires a reliable publisher. A best-effort subscriber can accept either reliability policy; other QoS policies are held compatible here.', goal: 'Connect a reliable subscriber to the sensor publisher.', controls: [control('offered','Publisher reliability','best effort','reliable'), control('requested','Subscriber reliability','reliable','best effort')], command: 'ros2 topic info /scan --verbose' },
  { id: 'services', title: 'Service request and response', concept: 'A service handles a request and returns a response. This example models AddTwoInts.', goal: 'Reach the correct service and return 42.', controls: [control('name','Service name','/sum','/add_two_ints'), control('a','Request a','10','20','30'), control('b','Request b','2','12','22')], command: 'ros2 service call /add_two_ints example_interfaces/srv/AddTwoInts "{a: 20, b: 22}"' },
  { id: 'actions', title: 'Action goal and cancellation', concept: 'Actions accept goals, provide feedback and return terminal results. Cancellation is distinct from successful completion.', goal: 'Send an accepted goal and cancel after the first feedback.', controls: [control('goal','Goal distance (m)','-1','3'), control('cancel','Cancel request','never','after first feedback')], command: 'ros2 action list -t\nros2 action info /navigate_to_pose' },
  { id: 'parameters', title: 'Parameter validation', concept: 'Nodes can reject invalid parameter changes. The example node accepts a double speed limit between 0 and 1 m/s.', goal: 'Apply a valid speed limit of 0.5 m/s without changing the value on rejection.', controls: [control('value','Requested speed (m/s)','1.5','0.5','0.0'), control('type','Parameter type','string','double')], command: 'ros2 param get /controller speed_limit\nros2 param set /controller speed_limit 0.5' },
  { id: 'tf2', title: 'TF2 coordinate transformation', concept: 'A planar transform rotates a point in base_link and then translates it into map. The point is (1, 0) m and the translation is (2, 1) m.', goal: 'Transform the point to (2, 2) m in map.', controls: [control('yaw','map to base_link yaw (degrees)','0','90','180','-90')], command: 'ros2 run tf2_ros tf2_echo map base_link' },
  { id: 'urdf', title: 'URDF joint modelling', concept: 'A fixed joint cannot rotate. A revolute joint rotates about its axis within limits. Here a 1 m link rotates about +Z with limits ±90 degrees.', goal: 'Use a revolute joint to reach (0, 1) m.', controls: [control('joint','Joint type','fixed','revolute'), control('angle','Requested joint angle (degrees)','0','90','-90','180')], command: 'check_urdf robot.urdf\nros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:="<robot ...>"' },
  { id: 'navigation', title: 'Navigation and occupancy mapping', concept: 'Plan on a small known occupancy grid using four-connected breadth-first search. Unknown cells are not traversable until observed; this is not a SLAM estimator.', goal: 'Observe the unknown corridor and find a collision-free path to the goal.', controls: [control('observe','Simulated observation','none','reveal corridor'), control('blocked','Corridor state','blocked','clear')], command: 'ros2 topic echo /map --once\nros2 action info /navigate_to_pose' },
  { id: 'debug', title: 'ROS graph debugging', concept: 'Inspect graph, topic types and QoS before changing a node. The simulated /scan publisher uses best effort and sensor_msgs/msg/LaserScan.', goal: 'Restore sensor delivery by matching the topic, type and reliability.', controls: [control('topic','Subscriber topic','/laser','/scan'), control('type','Subscriber type','std_msgs/msg/String','sensor_msgs/msg/LaserScan'), control('qos','Subscriber reliability','reliable','best effort')], command: 'ros2 node list\nros2 topic list -t\nros2 topic info /scan --verbose' },
];
export function initialSettings(lab: Lab): Settings {
  return Object.fromEntries(lab.controls.map(c => [c.key, c.options[0]]));
}
export function reliabilityCompatible(offered: string, requested: string): boolean {
  return (offered === 'reliable' || offered === 'best effort') &&
    (requested === 'best effort' || (requested === 'reliable' && offered === 'reliable'));
}
export function transformPoint(x: number, y: number, tx: number, ty: number, degrees: number): [number, number] {
  const angle = degrees * Math.PI / 180;
  const round = (n: number) => Math.round(n * 1000) / 1000 || 0;
  return [round(tx + x * Math.cos(angle) - y * Math.sin(angle)), round(ty + x * Math.sin(angle) + y * Math.cos(angle))];
}
export function shortestPath(grid: string[], start: number, goal: number): number[] {
  if (grid.length === 0 || grid[0].length === 0 || grid.some(row => row.length !== grid[0].length)) return [];
  const width = grid[0].length, size = width * grid.length;
  const free = (i: number) => Number.isInteger(i) && i >= 0 && i < size && ['.', 'S', 'G'].includes(grid[Math.floor(i / width)][i % width]);
  if (!free(start) || !free(goal)) return [];
  const queue = [start], previous = new Map<number, number>([[start, -1]]);
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current === goal) {
      const path: number[] = [];
      for (let p = goal; p !== -1; p = previous.get(p)!) path.push(p);
      return path.reverse();
    }
    const x = current % width, y = Math.floor(current / width);
    for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
      if (nx < 0 || nx >= width || ny < 0 || ny >= grid.length) continue;
      const next = ny * width + nx;
      if (free(next) && !previous.has(next)) { previous.set(next, current); queue.push(next); }
    }
  }
  return [];
}
export function evaluateLab(lab: Lab, s: Settings): Result {
  if (lab.controls.some(c => !c.options.includes(s[c.key]))) return { passed: false, summary: 'Invalid configuration', trace: ['Select a supported value for each control.'] };
  const result = (passed: boolean, summary: string, ...trace: string[]): Result => ({ passed, summary, trace });
  switch (lab.id) {
    case 'pubsub': {
      const ok = s.topic === '/chatter' && s.type === 'std_msgs/msg/String';
      return result(ok, ok ? 'Message delivered' : 'No compatible subscriber', 'Publisher: ' + s.topic + ' · ' + s.type, 'Subscriber: /chatter · std_msgs/msg/String', ok ? 'Received: hello' : 'Check topic name and message type.');
    }
    case 'qos': {
      const compatible = reliabilityCompatible(s.offered, s.requested);
      return result(compatible && s.requested === 'reliable', compatible ? 'Endpoints compatible' : 'Reliability mismatch', 'Offered: ' + s.offered, 'Requested: ' + s.requested, compatible ? 'Sample can be delivered.' : 'Reliable request cannot be met by best-effort offer.');
    }
    case 'services': {
      if (s.name !== '/add_two_ints') return result(false, 'Service unavailable', 'No server at ' + s.name);
      const sum = Number(s.a) + Number(s.b);
      return result(sum === 42, 'Response: ' + sum, 'Request: a=' + s.a + ', b=' + s.b, 'Server returned sum=' + sum);
    }
    case 'actions': {
      if (Number(s.goal) <= 0) return result(false, 'Goal rejected', 'Distance must be positive.', 'No feedback or result for a rejected goal.');
      const cancelled = s.cancel === 'after first feedback';
      return result(cancelled, cancelled ? 'Goal canceled' : 'Goal succeeded', 'Goal accepted: 3 m', 'Feedback: 1 m traveled', ...(cancelled ? ['Cancel accepted', 'Terminal state: CANCELED'] : ['Feedback: 2 m traveled', 'Terminal state: SUCCEEDED']));
    }
    case 'parameters': {
      const value = Number(s.value), accepted = s.type === 'double' && value >= 0 && value <= 1;
      return result(accepted && value === 0.5, accepted ? 'Parameter accepted' : 'Parameter rejected', 'Initial speed_limit: 0.2 m/s', 'Requested: ' + s.value + ' (' + s.type + ')', 'Current speed_limit: ' + (accepted ? value : 0.2) + ' m/s');
    }
    case 'tf2': {
      const [x,y] = transformPoint(1,0,2,1,Number(s.yaw));
      return result(x === 2 && y === 2, 'map point: (' + x + ', ' + y + ') m', 'base_link point: (1, 0) m', 'Rotate by ' + s.yaw + '°, then translate by (2, 1) m.');
    }
    case 'urdf': {
      const angle = Number(s.angle), valid = s.joint === 'fixed' ? angle === 0 : Math.abs(angle) <= 90;
      if (!valid) return result(false, 'Joint request rejected', 'Fixed joints do not move; revolute limits are ±90°.');
      const [x,y] = transformPoint(1,0,0,0,angle);
      return result(s.joint === 'revolute' && x === 0 && y === 1, 'Link tip: (' + x + ', ' + y + ') m', 'Joint type: ' + s.joint, 'Axis: 0 0 1; angle: ' + angle + '°', s.joint === 'revolute' ? '<limit lower="-1.5708" upper="1.5708" effort="1" velocity="1"/>' : 'Fixed transform; no joint motion.');
    }
    case 'navigation': {
      const middle = s.observe === 'none' ? '?' : s.blocked === 'blocked' ? '#' : '.';
      const grid = ['S..#.', '##.' + middle + '.', '...#G'];
      const path = shortestPath(grid, 0, 14);
      const rendered = grid.map((row,y) => [...row].map((cell,x) => cell === '.' && path.includes(y*5+x) ? '*' : cell).join(''));
      return { passed: path.length > 0, summary: path.length ? 'Path found: ' + (path.length-1) + ' steps' : 'No known collision-free path', trace: ['S = start; G = goal; # = occupied; ? = unknown; * = path.', 'Unknown cells remain blocked for planning until observed.', 'Four-connected shortest path; no robot dynamics or SLAM estimation.'], grid: rendered };
    }
    case 'debug': {
      const topic = s.topic === '/scan', type = s.type === 'sensor_msgs/msg/LaserScan', qos = reliabilityCompatible('best effort',s.qos);
      return result(topic && type && qos, topic && type && qos ? 'Sensor delivery restored' : 'Subscriber disconnected', 'Topic: ' + (topic ? 'match' : 'mismatch'), 'Message type: ' + (type ? 'match' : 'mismatch'), 'Reliability: ' + (qos ? 'compatible' : 'incompatible'));
    }
  }
}

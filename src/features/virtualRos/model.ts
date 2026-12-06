export const NODES = ['teleop', 'drive', 'lidar', 'robot_state'] as const;
export type NodeName = typeof NODES[number];
export const TOPICS = {
  '/cmd_vel': { type: 'geometry_msgs/msg/Twist', publishers: ['teleop'], subscribers: ['drive'] },
  '/odom': { type: 'nav_msgs/msg/Odometry', publishers: ['drive'], subscribers: [] },
  '/scan': { type: 'sensor_msgs/msg/LaserScan', publishers: ['lidar'], subscribers: [] },
  '/tf': { type: 'tf2_msgs/msg/TFMessage', publishers: ['drive', 'robot_state'], subscribers: [] },
} as const;
export type TopicName = keyof typeof TOPICS;
export type QoS = 'reliable' | 'best_effort';
export type Pose = { x: number; y: number; yaw: number };
export type Goal = { target: number; state: 'active' | 'succeeded' | 'canceled' | 'aborted' };
export type VirtualState = {
  nodes: NodeName[]; pose: Pose; limit: number; offered: QoS; requested: QoS; lastCommand: string;
  goal: Goal | null; sampled: boolean; packageName: string;
};
export const initialState = (): VirtualState => ({
  nodes: [...NODES], pose: { x: 0, y: 0, yaw: 0 }, limit: 0.5, offered: 'reliable', requested: 'reliable',
  lastCommand: 'No samples yet.', goal: null, sampled: false, packageName: 'warehouse_demo'
});
export const DEFAULT_LAUNCH = '{\n  "nodes": ["teleop", "drive", "lidar", "robot_state"]\n}';
export const isNode = (name: string): name is NodeName => NODES.includes(name as NodeName);
export const isTopic = (name: string): name is TopicName => Object.prototype.hasOwnProperty.call(TOPICS,name);
export const hasNode = (s: VirtualState,n: NodeName) => s.nodes.includes(n);
export function endpoints(s: VirtualState, topic: TopicName) {
  const t = TOPICS[topic];
  return { publishers: t.publishers.filter(n => hasNode(s,n)), subscribers: t.subscribers.filter(n => hasNode(s,n)) };
}
export function tfEdges(s: VirtualState): [string,string][] {
  return [...(hasNode(s,'drive') ? [['odom','base_link']] : []),
    ...(hasNode(s,'robot_state') && hasNode(s,'lidar') ? [['base_link','laser']] : [])] as [string,string][];
}
const bounded = (v: number, max: number) => Math.max(-max,Math.min(max,v));
const fail = (s: VirtualState, output: string) => ({ state:s, output });
export function setNode(s: VirtualState, name: NodeName, enabled: boolean) {
  const nodes = NODES.filter(n => n===name ? enabled : hasNode(s,n));
  const goal = name==='drive'&&!enabled&&s.goal?.state==='active' ? {...s.goal,state:'aborted' as const} : s.goal;
  return {...s,nodes,goal};
}
export function publishTwist(s: VirtualState, linear: number, angular: number) {
  if (![linear,angular].every(Number.isFinite)) return fail(s,'Use finite Twist values.');
  if (!hasNode(s,'teleop')) return fail(s,'Publisher /teleop is inactive.');
  const msg = `linear.x=${linear.toFixed(2)}, angular.z=${angular.toFixed(2)}`;
  if (!hasNode(s,'drive') || (s.offered==='best_effort' && s.requested==='reliable')) {
    return {state:{...s,lastCommand:msg},output:'Published; no delivery to /drive (inactive or QoS mismatch).'};
  }
  if (s.goal?.state==='active') return fail(s,'Cancel the active goal before manual control.');
  const yaw=s.pose.yaw+bounded(angular,1)*0.5, step=bounded(linear,s.limit)*0.5, midpoint=(s.pose.yaw+yaw)/2;
  return {state:{...s,lastCommand:msg,pose:{x:bounded(s.pose.x+step*Math.cos(midpoint),3),y:bounded(s.pose.y+step*Math.sin(midpoint),3),yaw}},
    output:'Delivered to /drive. Integrated one 0.5 s virtual step.'};
}
export function setSpeed(s: VirtualState, value: number) {
  if (!hasNode(s,'drive')) return fail(s,'Node /drive is inactive.');
  if (!Number.isFinite(value)||value<0.1||value>1) return fail(s,'Speed limit must be 0.1–1.0 m/s.');
  return {state:{...s,limit:value},output:`speed_limit = ${value} m/s`};
}
export function resetPose(s:VirtualState) {
  if (!hasNode(s,'drive')) return fail(s,'Service unavailable: /drive is inactive.');
  return {state:{...s,pose:{x:0,y:0,yaw:0},goal:null},output:'Trigger response: success=true; virtual pose reset.'};
}
export function goalControl(s:VirtualState, action:'send'|'step'|'cancel') {
  if (!hasNode(s,'drive')) return fail(s,'Action server /drive is inactive.');
  if (action==='send') {
    if(s.goal?.state==='active') return fail(s,'A goal is already active.');
    return {state:{...s,goal:{target:2,state:'active' as const}},output:'Goal accepted: virtual dock at x = 2 m.'};
  }
  if (s.goal?.state!=='active') return fail(s,'No active goal.');
  if (action==='cancel') return {state:{...s,goal:{...s.goal,state:'canceled' as const}},output:'Goal canceled. Position unchanged.'};
  const dx=s.goal.target-s.pose.x, next=s.pose.x+Math.sign(dx)*Math.min(Math.abs(dx),s.limit*0.5);
  const finished=Math.abs(next-s.goal.target)<1e-8;
  return {state:{...s,pose:{...s.pose,x:next},goal:{...s.goal,state:finished?'succeeded' as const:'active' as const}},
    output:finished?'Goal succeeded.':`Feedback: ${Math.abs(s.goal.target-next).toFixed(2)} m remaining along x.`};
}
export function applyLaunch(s: VirtualState, input:string) {
  try {
    const {nodes}=JSON.parse(input);
    if (!Array.isArray(nodes)||nodes.some(v=>typeof v!=='string'||!isNode(v))||new Set(nodes).size!==nodes.length)
      return fail(s,'Launch requires unique nodes from the workspace catalog.');
    return {state:{...s,nodes:NODES.filter(n=>nodes.includes(n)),
      goal:!nodes.includes('drive')&&s.goal?.state==='active'?{...s.goal,state:'aborted' as const}:s.goal},output:`Launched ${nodes.length} virtual nodes.`};
  } catch { return fail(s,'Invalid launch JSON. Use {"nodes":["drive"]}.'); }
}
export function echoTopic(s: VirtualState, name: TopicName): string {
  if (!endpoints(s,name).publishers.length) return 'No active publisher.';
  if (name==='/cmd_vel') return s.lastCommand;
  if (name==='/odom') return `x: ${s.pose.x.toFixed(2)} m  y: ${s.pose.y.toFixed(2)} m  yaw: ${s.pose.yaw.toFixed(2)} rad`;
  if (name==='/tf') return tfEdges(s).map(([p,c])=>`${p} → ${c}`).join('\n') || 'No active frames.';
  return s.sampled?'ranges (m): [1.20, 2.10, 2.40, 2.10, 1.20]':'No scan yet. Sample LiDAR in the visualizer.';
}
export const PACKAGE_RE=/^[a-z][a-z0-9_]{0,47}$/;
export function packageFiles(name:string) {
  if(!PACKAGE_RE.test(name)) return {};
  return {
    'package.xml': `<?xml version="1.0"?>\n<package format="3">\n  <name>${name}</name>\n  <version>0.0.0</version>\n  <description>Virtual workspace starter</description>\n  <maintainer email="student@example.com">Student</maintainer>\n  <license>Apache-2.0</license>\n  <buildtool_depend>ament_cmake</buildtool_depend>\n  <export><build_type>ament_cmake</build_type></export>\n</package>\n`,
    'CMakeLists.txt': `cmake_minimum_required(VERSION 3.8)\nproject(${name})\nfind_package(ament_cmake REQUIRED)\nament_package()\n`,
  };
}
export function command(s:VirtualState, raw:string) {
  const [ros, tool, op, target, arg, ...extra]=raw.trim().split(/\s+/);
  if (ros!=='ros2') return fail(s,'Only the listed virtual ros2 exercises are supported.');
  if (tool==='node' && op==='list' && !target) return fail(s, s.nodes.map(n=>'/'+n).join('\n')||'No active nodes.');
  if (tool==='node' && op==='info'&&target?.startsWith('/')&&!arg&&isNode(target.slice(1))) {
    const n=target.slice(1) as NodeName;
    const matches=(key:'publishers'|'subscribers')=>(Object.keys(TOPICS) as TopicName[]).filter(t=>(TOPICS[t][key] as readonly string[]).includes(n)).join(', ')||'none';
    return fail(s,hasNode(s,n)?`${target}\nPublishes: ${matches('publishers')}\nSubscribes: ${matches('subscribers')}`:'Node inactive.');
  }
  if (tool==='topic'&&op==='list'&&!target) return fail(s,(Object.keys(TOPICS) as TopicName[]).filter(t=>{const e=endpoints(s,t);return e.publishers.length+e.subscribers.length;}).join('\n')||'No active topics.');
  if (tool==='topic'&&op==='info'&&isTopic(target)&&!arg) {const e=endpoints(s,target);return fail(s,`Type: ${TOPICS[target].type}\nPublishers: ${e.publishers.length}; Subscribers: ${e.subscribers.length}`);}
  if (tool==='topic'&&op==='echo'&&isTopic(target)&&!arg) return fail(s,echoTopic(s,target));
  if (tool==='service'&&op==='list'&&!target) return fail(s,hasNode(s,'drive')?'/reset_pose':'No active services.');
  if (tool==='service'&&op==='call'&&target==='/reset_pose'&&!arg) return resetPose(s);
  if (tool==='action'&&op==='list'&&!target) return fail(s,hasNode(s,'drive')?'/dock':'No active actions.');
  if (tool==='action'&&op==='send_goal'&&target==='/dock'&&!arg) return goalControl(s,'send');
  if (tool==='param'&&op==='get'&&target==='/drive'&&arg==='speed_limit'&&!extra.length) return fail(s,hasNode(s,'drive')?`speed_limit = ${s.limit} m/s`:'Node /drive is inactive.');
  if (tool==='param'&&op==='set'&&target==='/drive'&&arg==='speed_limit'&&extra.length===1) return setSpeed(s,Number(extra[0]));
  if (tool==='pkg'&&op==='create'&&target&&PACKAGE_RE.test(target)&&!arg) return {state:{...s,packageName:target},output:`Generated virtual ament_cmake starter: ${target}. Open Configuration to inspect its files.`};
  return fail(s,'Unsupported exercise command. Nothing ran; use one of the examples.');
}

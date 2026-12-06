import { useState } from 'react';
import { applyLaunch, command, DEFAULT_LAUNCH, echoTopic, endpoints, goalControl, hasNode, initialState, isTopic, NODES, packageFiles, publishTwist, resetPose, setNode, setSpeed, tfEdges, TOPICS } from './model';
import type { QoS, TopicName, VirtualState } from './model';
import { DEFAULT_DESCRIPTION, inspectDescription } from './description';
import './workspace.css';

const views=['Graph & I/O','Visualization','Configuration','Terminal'] as const;
const examples=['ros2 node list','ros2 node info /drive','ros2 topic list','ros2 topic info /cmd_vel','ros2 topic echo /odom','ros2 service call /reset_pose','ros2 action send_goal /dock','ros2 param set /drive speed_limit 0.75','ros2 pkg create demo_robot'];
type Result={state:VirtualState;output:string};

export default function VirtualWorkspace(){
  const [s,setS]=useState(initialState);
  const [view,setView]=useState<typeof views[number]>('Graph & I/O');
  const [topic,setTopic]=useState<TopicName>('/cmd_vel');
  const [linear,setLinear]=useState(0.25);
  const [angular,setAngular]=useState(0);
  const [speed,setSpeedInput]=useState('0.5');
  const [launch,setLaunch]=useState(DEFAULT_LAUNCH);
  const [urdf,setUrdf]=useState(DEFAULT_DESCRIPTION);
  const [format,setFormat]=useState<'package.xml'|'CMakeLists.txt'>('package.xml');
  const [terminal,setTerminal]=useState(examples[0]);
  const [history,setHistory]=useState<string[]>([]);
  const [status,setStatus]=useState('Ready. Changes stay in this workspace session.');
  const [laser,setLaser]=useState(true);
  const [frames,setFrames]=useState(true);
  const e=endpoints(s,topic);
  const apply=(r:Result)=>{setS(r.state);setStatus(r.output);};
  function submit(){
    const r=command(s,terminal); apply(r);
    setHistory(old=>[...old.slice(-11),`$ ${terminal}\n${r.output}`]);
  }
  function clear(){
    setS(initialState());setSpeedInput('0.5');setLinear(0.25);setAngular(0);setLaunch(DEFAULT_LAUNCH);
    setUrdf(DEFAULT_DESCRIPTION);setHistory([]);setTerminal(examples[0]);setTopic('/cmd_vel');setFormat('package.xml');
    setFrames(true);setLaser(true);setStatus('Workspace session reset.');
  }
  const activeEdges=tfEdges(s);
  const poseTransform=`translate(${s.pose.x*38},${-s.pose.y*38}) rotate(${-s.pose.yaw*180/Math.PI})`;
  return <section className="vr-workspace">
    <header className="vr-hero">
      <div><span>M06 / DEVELOPMENT WORKSPACE</span><h1>Virtual ROS 2 Workspace</h1>
      <p>Operate a small warehouse robot graph. Watch the same session change across the graph, visualizer, editors and terminal.</p></div>
      <b>SIMULATION ONLY</b>
    </header>
    <p className="vr-boundary">No ROS processes, DDS network, shell, or hardware. Closing the workspace discards this session; your learning data is unchanged.</p>
    <div className="vr-toolbar"><nav aria-label="Workspace view">
      {views.map(v=><button key={v} type="button" className="button-secondary" aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}
    </nav><button type="button" className="button-secondary" onClick={clear}>Reset workspace</button></div>
    <p role="status" className="vr-status">{status}</p>
    {view==='Graph & I/O' && <div className="vr-grid">
      <section className="panel vr-panel" aria-labelledby="vr-graph"><h2 id="vr-graph">ROS graph</h2>
        <div className="vr-nodes">{NODES.map(n=><label key={n}><input type="checkbox" checked={hasNode(s,n)}
          onChange={ev=>{setS(setNode(s,n,ev.target.checked));setStatus(`/${n} ${ev.target.checked?'started':'stopped'}.`);}}/> /{n}</label>)}</div>
        <p>Topic endpoints update as nodes start and stop. Choose a row to inspect the topic.</p>
        <ol className="vr-graph">{(Object.keys(TOPICS) as TopicName[]).map(t=>{
          const link=endpoints(s,t);
          return <li key={t}><button type="button" className="button-secondary" aria-pressed={topic===t} onClick={()=>setTopic(t)}>{t}</button>
            <span>{link.publishers.map(n=>'/'+n).join(', ')||'No publisher'} → {t} → {link.subscribers.map(n=>'/'+n).join(', ')||'No subscriber'}</span></li>;
        })}</ol>
      </section>
      <section className="panel vr-panel" aria-labelledby="vr-topic"><h2 id="vr-topic">Topic inspector</h2>
        <label>Topic <select value={topic} onChange={ev=>{if(isTopic(ev.target.value))setTopic(ev.target.value);}}>
          {Object.keys(TOPICS).map(t=><option key={t}>{t}</option>)}
        </select></label>
        <p><code>{TOPICS[topic].type}</code> · {e.publishers.length} publishers · {e.subscribers.length} subscribers</p>
        <pre>{echoTopic(s,topic)}</pre>
        <h3>Publish virtual Twist</h3>
        <div className="vr-fields">
          <label>Linear x (m/s)<input type="number" step="0.05" min="-1" max="1" value={linear} onChange={ev=>setLinear(Number(ev.target.value))}/></label>
          <label>Angular z (rad/s)<input type="number" step="0.1" min="-1" max="1" value={angular} onChange={ev=>setAngular(Number(ev.target.value))}/></label>
          <label>Publisher reliability <select value={s.offered} onChange={ev=>setS({...s,offered:ev.target.value as QoS})}><option>reliable</option><option>best_effort</option></select></label>
          <label>Subscriber reliability <select value={s.requested} onChange={ev=>setS({...s,requested:ev.target.value as QoS})}><option>reliable</option><option>best_effort</option></select></label>
        </div>
        <button type="button" className="button-secondary" onClick={()=>apply(publishTwist(s,linear,angular))}>Publish Twist</button>
      </section>
      <section className="panel vr-panel" aria-labelledby="vr-control"><h2 id="vr-control">Service, action & parameters</h2>
        <h3>/reset_pose · Trigger</h3><button type="button" className="button-secondary" onClick={()=>apply(resetPose(s))}>Call reset pose</button>
        <h3>/dock · Virtual action</h3><p>Goal state: {s.goal?.state??'idle'}</p>
        <div className="vr-actions"><button type="button" className="button-secondary" onClick={()=>apply(goalControl(s,'send'))}>Send dock goal</button>
        <button type="button" className="button-secondary" onClick={()=>apply(goalControl(s,'step'))}>Step goal</button>
        <button type="button" className="button-secondary" onClick={()=>apply(goalControl(s,'cancel'))}>Cancel goal</button></div>
        <h3>/drive · speed_limit</h3><p>Current limit: {s.limit.toFixed(2)} m/s</p>
        <label>Speed limit (m/s)<input type="number" min="0.1" max="1" step="0.05" value={speed} onChange={ev=>setSpeedInput(ev.target.value)}/></label>
        <button type="button" className="button-secondary" onClick={()=>apply(setSpeed(s,Number(speed)))}>Apply speed limit</button>
      </section>
    </div>}
    {view==='Visualization' && <div className="vr-grid">
      <section className="panel vr-panel"><h2>RViz-inspired scene</h2>
        <div className="vr-actions"><label><input type="checkbox" checked={frames} onChange={ev=>setFrames(ev.target.checked)}/> Show frames</label>
          <label><input type="checkbox" checked={laser} onChange={ev=>setLaser(ev.target.checked)}/> Show scan</label></div>
        <svg className="vr-scene" viewBox="-145 -125 290 250" role="img" aria-label="Virtual odometry, robot heading and sample laser overlay">
          {Array.from({length:7},(_,i)=> <path key={i} d={`M -114 ${(i-3)*38}H114 M ${(i-3)*38} -114V114`} stroke="#dce8ee" fill="none"/>)}
          {frames&&<path d="M0 0H25 M0 0V-25" stroke="#417d87" strokeWidth="2"/>}
          <g transform={poseTransform}>
            {laser&&s.sampled&&hasNode(s,'lidar')&&[-40,-20,0,20,40].map((a,i)=><path key={a} transform={`rotate(${a})`} d={`M 10 0H ${[46,80,91,80,46][i]}`} stroke="#a36c2b" strokeDasharray="3 3"/>)}
            <rect x="-11" y="-8" width="22" height="16" rx="4" fill="#147769"/>
            <path d="M 3 -4L10 0L3 4" fill="#fff"/>{frames&&<path d="M0 0V-14" stroke="#ce5c36" strokeWidth="2"/>}
          </g>
        </svg>
        <pre>{hasNode(s,'drive')?echoTopic(s,'/odom'):'Odometry unavailable: /drive inactive.'}</pre>
        <button type="button" className="button-secondary" onClick={()=>{if(!hasNode(s,'lidar')){setStatus('/lidar is inactive.');return;}setS({...s,sampled:true});setStatus('Five deterministic LiDAR samples published.');}}>Sample LiDAR</button>
      </section>
      <section className="panel vr-panel"><h2>TF tree</h2>
        {activeEdges.length?<ul>{activeEdges.map(([p,c])=><li key={c}><code>{p} → {c}</code></li>)}</ul>:<p>No active TF edges.</p>}
        <p>The list reflects available transforms; stopping a provider can disconnect the tree.</p><p>Scan ranges are fixed examples, not derived from the map.</p>
      </section>
    </div>}
    {view==='Configuration' && <div className="vr-grid">
      <section className="panel vr-panel"><h2>Launch configuration</h2><p>Workspace-only JSON, not executable ROS launch XML or Python.</p><label>Virtual launch JSON<textarea spellCheck={false} maxLength={3000} rows={7} value={launch} onChange={ev=>setLaunch(ev.target.value)}/></label>
        <button type="button" className="button-secondary" onClick={()=>apply(applyLaunch(s,launch))}>Apply virtual launch</button></section>
      <section className="panel vr-panel"><h2>URDF / Xacro editor</h2><p>Check XML and plain URDF link structure. Xacro is recognized but not expanded.</p><label>Robot description XML<textarea spellCheck={false} maxLength={12000} rows={10} value={urdf} onChange={ev=>setUrdf(ev.target.value)}/></label>
        <button type="button" className="button-secondary" onClick={()=>setStatus(inspectDescription(urdf))}>Check robot description</button></section>
      <section className="panel vr-panel"><h2>ROS 2 package exercise</h2><p>Use <code>ros2 pkg create demo_robot</code> in the virtual terminal to generate a minimal ament_cmake starter.</p>
        <label>Package file <select value={format} onChange={ev=>setFormat(ev.target.value as typeof format)}><option>package.xml</option><option>CMakeLists.txt</option></select></label>
        <p>Virtual package: <strong>{s.packageName}</strong></p><pre>{packageFiles(s.packageName)[format]}</pre></section>
    </div>}
    {view==='Terminal' && <section className="panel vr-panel"><h2>Practice terminal</h2><p>Commands are matched against a small allowlist. Some shorthand forms differ from the real CLI and never invoke a shell.</p>
      <div className="vr-examples">{examples.map(ex=><button type="button" className="button-secondary" key={ex} onClick={()=>setTerminal(ex)}>{ex}</button>)}</div>
      <form className="vr-command" onSubmit={ev=>{ev.preventDefault();submit();}}><label>Virtual command <input value={terminal} onChange={ev=>setTerminal(ev.target.value)} spellCheck={false} maxLength={180}/></label>
        <button type="submit" className="button-secondary">Run virtual command</button></form>
      <pre aria-label="Terminal history">{history.join('\n\n')||'No commands run.'}</pre>
    </section>}
  </section>;
}

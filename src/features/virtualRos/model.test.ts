import { describe, expect, it } from 'vitest';
import { applyLaunch, command, echoTopic, endpoints, goalControl, initialState, packageFiles, publishTwist, setNode, setSpeed, tfEdges } from './model';

describe('virtual ROS workspace model',()=>{
  it('reports live publisher and subscriber endpoints',()=>{
    const s=setNode(initialState(),'drive',false);
    expect(endpoints(s,'/cmd_vel')).toEqual({publishers:['teleop'],subscribers:[]});
    expect(tfEdges(s)).toEqual([['base_link','laser']]);
    expect(command(s,'ros2 node info /drive').output).toBe('Node inactive.');
  });
  it('delivers compatible virtual Twist and blocks incompatible reliability',()=>{
    const s=initialState(), r=publishTwist(s,1,0);
    expect(r.state.pose.x).toBe(0.25);
    expect(echoTopic(r.state,'/odom')).toContain('x: 0.25');
    expect(publishTwist({...s,offered:'best_effort'},1,0).state.pose.x).toBe(0);
    expect(publishTwist({...s,requested:'best_effort'},1,0).state.pose.x).toBe(0.25);
  });
  it('validates parameters and service availability',()=>{
    const s=initialState();
    expect(setSpeed(s,NaN).state).toBe(s);
    expect(command(s,'ros2 param set /drive speed_limit 0.9').state.limit).toBe(0.9);
    expect(command({...s,pose:{x:1,y:1,yaw:1}},'ros2 service call /reset_pose').state.pose.x).toBe(0);
    expect(command(setNode(s,'drive',false),'ros2 service call /reset_pose').output).toContain('unavailable');
  });
  it('delivers goal feedback, completion, cancellation and server-abort separately',()=>{
    const s=goalControl(initialState(),'send').state;
    expect(goalControl(s,'step').state.pose.x).toBe(0.25);
    expect(goalControl(s,'cancel').state.goal?.state).toBe('canceled');
    expect(setNode(s,'drive',false).goal?.state).toBe('aborted');
    let next=s; for(let i=0;i<8;i++)next=goalControl(next,'step').state;
    expect(next.goal?.state).toBe('succeeded');
    expect(next.pose.x).toBe(2);
  });
  it('rejects invalid launches without changing live state',()=>{
    const s=initialState();
    expect(applyLaunch(s,'{"nodes":["drive","unknown"]}').state).toBe(s);
    expect(applyLaunch(s,'{"nodes":["drive","drive"]}').state).toBe(s);
    expect(applyLaunch(s,'{"nodes":["drive"]}').state.nodes).toEqual(['drive']);
    expect(applyLaunch(s,'null').state).toBe(s);
  });
  it('uses exact virtual commands without interpreting shell operators',()=>{
    const s=initialState();
    expect(command(s,'ros2 service call /reset_pose; anything').state).toBe(s);
    expect(command(s,'ros2 topic echo __proto__').output).toContain('Unsupported');
    const p=command(s,'ros2 pkg create robot_tools').state;
    expect(packageFiles(p.packageName)['package.xml']).toContain('<name>robot_tools</name>');
    expect(packageFiles('../test')).toEqual({});
  });
});

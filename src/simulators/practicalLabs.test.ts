import { describe, expect, it } from 'vitest';
import { evaluateLab, initialSettings, labs, reliabilityCompatible, shortestPath, transformPoint } from './practicalLabs';
import type { LabId, Settings } from './practicalLabs';
const run = (id: LabId, changes: Settings = {}) => {
  const lab = labs.find(item => item.id === id)!;
  return evaluateLab(lab, { ...initialSettings(lab), ...changes });
};
describe('M4 practical lab models', () => {
  it('starts all nine labs with an unfinished mission and rejects invalid input', () => {
    expect(labs).toHaveLength(9);
    for (const lab of labs) {
      expect(evaluateLab(lab, initialSettings(lab)).passed).toBe(false);
      expect(evaluateLab(lab, {}).summary).toBe('Invalid configuration');
    }
  });
  it('requires both topic and type matches', () => {
    expect(run('pubsub',{topic:'/chatter'}).passed).toBe(false);
    expect(run('pubsub',{topic:'/chatter',type:'std_msgs/msg/String'}).passed).toBe(true);
  });
  it('models offered/requested reliability direction', () => {
    expect(reliabilityCompatible('best effort','reliable')).toBe(false);
    expect(reliabilityCompatible('reliable','best effort')).toBe(true);
    expect(reliabilityCompatible('best effort','best effort')).toBe(true);
    expect(reliabilityCompatible('reliable','reliable')).toBe(true);
    expect(reliabilityCompatible('invalid','best effort')).toBe(false);
    expect(run('qos',{requested:'best effort'}).passed).toBe(false);
    expect(run('qos',{offered:'reliable'}).passed).toBe(true);
  });
  it('distinguishes missing service from incorrect arithmetic', () => {
    expect(run('services',{a:'20',b:'22'}).summary).toBe('Service unavailable');
    expect(run('services',{name:'/add_two_ints',a:'20',b:'2'}).summary).toBe('Response: 22');
    expect(run('services',{name:'/add_two_ints',a:'20',b:'22'}).passed).toBe(true);
  });
  it('distinguishes rejected, successful and canceled action goals', () => {
    expect(run('actions').summary).toBe('Goal rejected');
    expect(run('actions',{goal:'3'}).summary).toBe('Goal succeeded');
    expect(run('actions',{goal:'3',cancel:'after first feedback'}).trace).toContain('Terminal state: CANCELED');
    expect(run('actions',{goal:'3',cancel:'after first feedback'}).passed).toBe(true);
  });
  it('rejects parameter type and range without changing current value', () => {
    expect(run('parameters',{type:'double'}).trace).toContain('Current speed_limit: 0.2 m/s');
    expect(run('parameters',{value:'0.5'}).passed).toBe(false);
    expect(run('parameters',{value:'0.5',type:'double'}).passed).toBe(true);
  });
  it('rotates then translates in the target frame', () => {
    expect(transformPoint(1,0,2,1,90)).toEqual([2,2]);
    expect(transformPoint(1,0,2,1,-90)).toEqual([2,0]);
    expect(run('tf2',{yaw:'90'}).passed).toBe(true);
  });
  it('enforces fixed and revolute joint constraints', () => {
    expect(run('urdf',{angle:'90'}).summary).toBe('Joint request rejected');
    expect(run('urdf',{joint:'revolute',angle:'180'}).passed).toBe(false);
    expect(run('urdf',{joint:'revolute',angle:'90'}).passed).toBe(true);
  });
  it('finds a shortest four-connected path without crossing unknown or occupied cells', () => {
    expect(shortestPath(['S?G'],0,2)).toEqual([]);
    expect(shortestPath(['S#G'],0,2)).toEqual([]);
    expect(shortestPath(['S.G'],0,2)).toEqual([0,1,2]);
    expect(shortestPath(['S#','..','.G'],0,5)).toEqual([0,2,3,5]);
    expect(shortestPath(['S.','G'],0,2)).toEqual([]);
    expect(shortestPath(['S.G'],-1,2)).toEqual([]);
    expect(run('navigation',{blocked:'clear'}).passed).toBe(false);
    expect(run('navigation',{observe:'reveal corridor'}).passed).toBe(false);
    const success = run('navigation',{observe:'reveal corridor',blocked:'clear'});
    expect(success.passed).toBe(true);
    expect(success.summary).toBe('Path found: 6 steps');
    expect(success.grid).toEqual(['S**#.','##***','...#G']);
  });
  it('requires all three diagnostic fixes', () => {
    expect(run('debug',{topic:'/scan',type:'sensor_msgs/msg/LaserScan'}).passed).toBe(false);
    expect(run('debug',{topic:'/scan',type:'sensor_msgs/msg/LaserScan',qos:'best effort'}).passed).toBe(true);
  });
});

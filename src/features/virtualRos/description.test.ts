// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { DEFAULT_DESCRIPTION, inspectDescription } from './description';

it('validates a small linked URDF without claiming full validation',()=>{
  expect(inspectDescription(DEFAULT_DESCRIPTION)).toContain('2 links and 1 joints');
  expect(inspectDescription(DEFAULT_DESCRIPTION.replace('link="laser"','link="missing"'))).toContain('known');
  expect(inspectDescription('<robot><link name="a"/><link name="b"/></robot>')).toContain('connected');
  expect(inspectDescription('<robot')).toContain('valid XML');
});
it('refuses entity expansion, reports Xacro and catches cyclic graphs',()=>{
  expect(inspectDescription('<!DOCTYPE robot><robot/>')).toContain('without DTDs');
  expect(inspectDescription('<robot xmlns:xacro="http://www.ros.org/wiki/xacro"><xacro:macro name="test"/></robot>')).toContain('does not expand');
  const cyclic=DEFAULT_DESCRIPTION.replace('</robot>','<joint name="cycle"><parent link="laser"/><child link="base_link"/></joint></robot>');
  expect(inspectDescription(cyclic)).toContain('cycle');
});

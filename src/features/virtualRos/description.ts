export const DEFAULT_DESCRIPTION = `<robot name="warehouse_amr" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <link name="base_link"/>
  <link name="laser"/>
  <joint name="laser_mount" type="fixed">
    <parent link="base_link"/>
    <child link="laser"/>
  </joint>
</robot>`;

export function inspectDescription(source:string): string {
  if (source.length>12000 || /<!DOCTYPE|<!ENTITY/i.test(source)) return 'Only small XML descriptions without DTDs or entities are accepted.';
  const doc=new DOMParser().parseFromString(source,'application/xml');
  const root=doc.documentElement;
  if (root.localName!=='robot'||doc.getElementsByTagName('parsererror').length) return 'Expected valid XML with a <robot> root.';
  const children=Array.from(root.children);
  const links=children.filter(e=>e.tagName==='link').map(e=>e.getAttribute('name'));
  const joints=children.filter(e=>e.tagName==='joint');
  const jointNames=joints.map(e=>e.getAttribute('name'));
  const macros=Array.from(root.getElementsByTagName('*')).some(e=>e.prefix==='xacro')||/\$\{/.test(source);
  if (macros) return 'Xacro syntax recognized. This editor does not expand macros; validate the expanded URDF in real ROS.';
  if (!links.length||links.some(n=>!n)||new Set(links).size!==links.length) return 'Direct links require unique nonempty names.';
  if(jointNames.some(n=>!n)||new Set(jointNames).size!==jointNames.length) return 'Direct joints require unique nonempty names.';
  const parents=new Map<string,string>();
  for(const joint of joints) {
    const p=joint.querySelector('parent')?.getAttribute('link'), c=joint.querySelector('child')?.getAttribute('link');
    if(!p||!c||!links.includes(p)||!links.includes(c)||p===c||parents.has(c)) return 'Each joint must connect known, distinct links and each child can have one parent.';
    parents.set(c,p);
  }
  for(const link of links) {
    const seen=new Set<string>(); let node=link!;
    while(parents.has(node)){if(seen.has(node))return 'Joint graph contains a cycle.'; seen.add(node); node=parents.get(node)!;}
  }
  if(links.length-joints.length!==1)return 'Link graph requires a single connected root.';
  return `Structure valid: ${links.length} links and ${joints.length} joints. This is not full URDF validation.`;
}

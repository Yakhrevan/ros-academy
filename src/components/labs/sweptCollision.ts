export type Point = readonly [number, number];
export type Box = Readonly<{ min: Point; max: Point }>;

export function expandBox(box: Box, halfWidth: number): Box {
  return { min: [box.min[0] - halfWidth, box.min[1] - halfWidth], max: [box.max[0] + halfWidth, box.max[1] + halfWidth] };
}

export function inBox(point: Point, box: Box): boolean {
  return point[0] >= box.min[0] && point[0] <= box.max[0] && point[1] >= box.min[1] && point[1] <= box.max[1];
}

// Clip the finite centre segment against both closed slabs. t is path fraction.
export function firstContact(start: Point, end: Point, box: Box): number | null {
  let enter = 0;
  let exit = 1;
  for (const axis of [0, 1] as const) {
    const delta = end[axis] - start[axis];
    if (delta === 0) {
      if (start[axis] < box.min[axis] || start[axis] > box.max[axis]) return null;
      continue;
    }
    const a = (box.min[axis] - start[axis]) / delta;
    const b = (box.max[axis] - start[axis]) / delta;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    if (enter > exit) return null;
  }
  return enter;
}

export function assessSweep(start: Point, end: Point, halfWidth: number, obstacles: readonly Box[]) {
  let endpointContact = false;
  let first: number | null = null;
  for (const box of obstacles) {
    const expanded = expandBox(box, halfWidth);
    endpointContact ||= inBox(start, expanded) || inBox(end, expanded);
    const contact = firstContact(start, end, expanded);
    if (contact !== null && (first === null || contact < first)) first = contact;
  }
  return { endpointContact, first };
}

import { trackWidth, wheelRadius } from './differentialDrive';

export type Point = { x: number; y: number };
export const routePresets = {
  aisle: [{ x: 1, y: 0 }, { x: 2, y: 0 }],
  corner: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
  loop: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 0 }],
} satisfies Record<string, Point[]>;
export const waypointTolerance = 0.06;
export const trackingStep = 0.05;
export const trackingSteps = 800;
const origin = { x: 0, y: 0 };
const limit = (n: number, max: number) => Math.max(-max, Math.min(max, n));
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

function lateralDistance(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return Math.hypot(point.x - start.x, point.y - start.y);
  return Math.abs(dx * (point.y - start.y) - dy * (point.x - start.x)) / length;
}

export function trackWaypoints(route: readonly Point[], initialHeading = 0) {
  if (route.length < 1 || route.length > 8 ||
      !Number.isFinite(initialHeading) || Math.abs(initialHeading) > Math.PI ||
      route.some(({x,y}) => !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 5 || Math.abs(y) > 5)) {
    throw new RangeError('Use 1–8 waypoints within ±5 m and a heading within ±π rad.');
  }
  let x = 0, y = 0, heading = initialHeading, next = 0;
  let maxCrossTrack = 0, maxHeadingError = 0;
  const samples: Array<Point & { heading: number; time: number; left: number; right: number; accepted: number }> = [];
  for (let i = 0; i <= trackingSteps; i++) {
    while (next < route.length && Math.hypot(route[next].x - x, route[next].y - y) <= waypointTolerance) next++;
    const goal = route[next];
    if (!goal || i === trackingSteps) {
      samples.push({ x, y, heading, time: i * trackingStep, left: 0, right: 0, accepted: next });
      break;
    }
    const dx = goal.x - x, dy = goal.y - y;
    const headingError = wrap(Math.atan2(dy, dx) - heading);
    maxHeadingError = Math.max(maxHeadingError, Math.abs(headingError));
    maxCrossTrack = Math.max(maxCrossTrack, lateralDistance({x,y}, route[next - 1] ?? origin, goal));
    const linear = Math.abs(headingError) > 0.7 ? 0 : Math.min(0.28, 1.1 * Math.hypot(dx, dy)) * Math.cos(headingError);
    const angular = limit(2.5 * headingError, 1.5);
    const left = (linear - angular * trackWidth / 2) / wheelRadius;
    const right = (linear + angular * trackWidth / 2) / wheelRadius;
    samples.push({ x, y, heading, time: i * trackingStep, left, right, accepted: next });
    const halfTurn = angular * trackingStep / 2;
    const delta = linear * trackingStep * (halfTurn === 0 ? 1 : Math.sin(halfTurn) / halfTurn);
    x += delta * Math.cos(heading + halfTurn);
    y += delta * Math.sin(heading + halfTurn);
    heading = wrap(heading + 2 * halfTurn);
  }
  return { samples, completed: next === route.length, accepted: next, maxCrossTrack, maxHeadingError, final: samples[samples.length - 1] };
}

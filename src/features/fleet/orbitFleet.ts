export const ORBIT_SCHEMA_VERSION = '2.0.0' as const;

export interface FleetRobot {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly batteryPct: number;
  readonly status: 'IDLE' | 'BUSY' | 'CHARGING' | 'FAULT';
  readonly zoneId: string;
}

export interface FleetTask {
  readonly orderId: string;
  readonly targetX: number;
  readonly targetY: number;
  readonly minBatteryPct: number;
}

export interface Vda5050OrderEnvelope {
  readonly headerId: number;
  readonly timestamp: string;
  readonly version: '2.0.0';
  readonly manufacturer: 'ROS_ACADEMY';
  readonly serialNumber: string;
  readonly orderId: string;
  readonly orderUpdateId: number;
}

/**
 * Nearest-available ORBIT fleet task allocator that enforces battery & fault constraints.
 */
export function allocateFleetTask(
  robots: readonly FleetRobot[],
  task: FleetTask,
): { readonly assignedRobotId: string | null; readonly reason: string } {
  const candidates = robots
    .filter((r) => r.status === 'IDLE' && r.batteryPct >= task.minBatteryPct)
    .map((r) => ({
      robot: r,
      dist: Math.hypot(r.x - task.targetX, r.y - task.targetY),
    }))
    .sort((a, b) => a.dist - b.dist);

  if (candidates.length === 0) {
    return {
      assignedRobotId: null,
      reason: 'No IDLE robot meets minimum battery threshold; dispatch to charger or wait.',
    };
  }
  const best = candidates[0];
  return {
    assignedRobotId: best.robot.id,
    reason: `Assigned to ${best.robot.id} (distance ${best.dist.toFixed(2)} m, battery ${best.robot.batteryPct}%).`,
  };
}

/**
 * Detect zone-level circular wait / intersection deadlock between two or more busy robots.
 */
export function detectZoneDeadlock(
  requests: readonly { readonly robotId: string; readonly holdingZone: string; readonly waitingForZone: string }[],
): { readonly deadlock: boolean; readonly involvedRobots: readonly string[] } {
  const holder = new Map<string, string>();
  for (const req of requests) holder.set(req.holdingZone, req.robotId);

  const waitsFor = new Map<string, string>();
  for (const req of requests) {
    const targetHolder = holder.get(req.waitingForZone);
    if (targetHolder && targetHolder !== req.robotId) {
      waitsFor.set(req.robotId, targetHolder);
    }
  }

  for (const start of waitsFor.keys()) {
    const seen = new Set<string>();
    let cur: string | undefined = start;
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      cur = waitsFor.get(cur);
      if (cur === start) {
        return { deadlock: true, involvedRobots: Array.from(seen) };
      }
    }
  }
  return { deadlock: false, involvedRobots: [] };
}

export function buildVda5050OrderHeader(serialNumber: string, orderId: string): Vda5050OrderEnvelope {
  return {
    headerId: 1,
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    manufacturer: 'ROS_ACADEMY',
    serialNumber,
    orderId,
    orderUpdateId: 0,
  };
}

import { describe, expect, it } from 'vitest';
import { allocateFleetTask, buildVda5050OrderHeader, detectZoneDeadlock } from './orbitFleet';
import { evaluateSimToRealTransfer } from '../research/aiRobotics';
import { evaluatePhysicalSafetyGate } from '../hardware/physicalSafetyGate';

describe('M25–M29 Fleet, Research & Physical Safety Gate', () => {
  it('M25: allocates nearest eligible AMR and detects circular zone deadlocks', () => {
    const alloc = allocateFleetTask(
      [
        { id: 'amr-1', x: 10, y: 0, batteryPct: 80, status: 'IDLE', zoneId: 'Z1' },
        { id: 'amr-2', x: 2, y: 0, batteryPct: 12, status: 'IDLE', zoneId: 'Z2' },
        { id: 'amr-3', x: 4, y: 0, batteryPct: 65, status: 'IDLE', zoneId: 'Z3' },
      ],
      { orderId: 'ORD-101', targetX: 0, targetY: 0, minBatteryPct: 25 },
    );
    expect(alloc.assignedRobotId).toBe('amr-3');

    const deadlock = detectZoneDeadlock([
      { robotId: 'amr-1', holdingZone: 'A', waitingForZone: 'B' },
      { robotId: 'amr-2', holdingZone: 'B', waitingForZone: 'A' },
    ]);
    expect(deadlock.deadlock).toBe(true);
    expect(deadlock.involvedRobots).toHaveLength(2);

    const vda = buildVda5050OrderHeader('AMR-003', 'ORD-101');
    expect(vda.version).toBe('2.0.0');
  });

  it('M26–M29: computes sim-to-real transfer gap and enforces physical safety gate', () => {
    const gap = evaluateSimToRealTransfer(0.92, 0.65);
    expect(gap.transferGapPct).toBeCloseTo(27, 5);
    expect(gap.recommendation).toContain('domain randomization');

    const denied = evaluatePhysicalSafetyGate({
      operatorId: 'eng-1',
      estopVerified: false,
      wheelsRaisedOrClear: true,
      watchdogTimeoutMs: 100,
      nativeAgentConnected: true,
    });
    expect(denied.authorized).toBe(false);
    expect(denied.blockers[0]).toContain('E-Stop');

    const ok = evaluatePhysicalSafetyGate({
      operatorId: 'eng-1',
      estopVerified: true,
      wheelsRaisedOrClear: true,
      watchdogTimeoutMs: 100,
      nativeAgentConnected: true,
    });
    expect(ok.authorized).toBe(true);
  });
});

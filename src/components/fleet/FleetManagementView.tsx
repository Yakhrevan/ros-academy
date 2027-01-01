import { useState } from 'react';
import {
  allocateFleetTask,
  buildVda5050OrderHeader,
  detectZoneDeadlock,
  ORBIT_SCHEMA_VERSION,
  type FleetRobot,
} from '../../features/fleet/orbitFleet';

const INITIAL_FLEET: FleetRobot[] = [
  { id: 'amr-01', x: 8, y: 2, batteryPct: 84, status: 'IDLE', zoneId: 'AISLE-A' },
  { id: 'amr-02', x: 2, y: 1, batteryPct: 14, status: 'IDLE', zoneId: 'DOCK-1' },
  { id: 'amr-03', x: 5, y: 3, batteryPct: 68, status: 'IDLE', zoneId: 'AISLE-B' },
];

export default function FleetManagementView() {
  const [targetX, setTargetX] = useState(1);
  const [targetY, setTargetY] = useState(1);
  const [minBattery, setMinBattery] = useState(25);
  const [simulateDeadlock, setSimulateDeadlock] = useState(false);

  const allocation = allocateFleetTask(INITIAL_FLEET, {
    orderId: 'ORD-2027-01',
    targetX,
    targetY,
    minBatteryPct: minBattery,
  });

  const deadlock = detectZoneDeadlock(
    simulateDeadlock
      ? [
          { robotId: 'amr-01', holdingZone: 'AISLE-A', waitingForZone: 'AISLE-B' },
          { robotId: 'amr-03', holdingZone: 'AISLE-B', waitingForZone: 'AISLE-A' },
        ]
      : [{ robotId: 'amr-01', holdingZone: 'AISLE-A', waitingForZone: 'AISLE-C' }],
  );

  const vdaHeader = buildVda5050OrderHeader(allocation.assignedRobotId ?? 'UNASSIGNED', 'ORD-2027-01');

  return (
    <section className="math-lab" aria-label="ORBIT Fleet Management">
      <div className="page-heading">
        <span className="eyebrow">M25 · ORBIT FLEET MANAGEMENT · VDA {ORBIT_SCHEMA_VERSION}</span>
        <h1>Multi-Robot Fleet &amp; VDA 5050 Dispatch</h1>
        <p>Auction-based task allocation, battery-aware charging thresholds, intersection deadlock detection, and VDA 5050 order envelopes.</p>
      </div>

      <div className="math-grid">
        <article className="panel">
          <h2>Task Dispatch &amp; Traffic Deadlock</h2>
          <div className="math-controls">
            <label><span>Target X (m): <b>{targetX}</b></span><input type="range" min="0" max="12" value={targetX} onChange={(e) => setTargetX(Number(e.target.value))} /></label>
            <label><span>Target Y (m): <b>{targetY}</b></span><input type="range" min="0" max="12" value={targetY} onChange={(e) => setTargetY(Number(e.target.value))} /></label>
            <label><span>Min Battery (%): <b>{minBattery}%</b></span><input type="range" min="5" max="90" step="5" value={minBattery} onChange={(e) => setMinBattery(Number(e.target.value))} /></label>
            <label className="math-checkbox"><input type="checkbox" checked={simulateDeadlock} onChange={(e) => setSimulateDeadlock(e.target.checked)} /><span>Simulate circular zone wait (AISLE-A ↔ AISLE-B)</span></label>
          </div>
          <div className="math-readout" style={{ marginTop: 12 }}>
            <div><span>Assigned Robot</span><b>{allocation.assignedRobotId ?? 'NONE'}</b></div>
            <div><span>Deadlock Status</span><b>{deadlock.deadlock ? `DEADLOCK (${deadlock.involvedRobots.join(', ')})` : 'CLEAR'}</b></div>
          </div>
          <p className="muted" style={{ marginTop: 8 }}>{allocation.reason}</p>
        </article>

        <article className="panel">
          <h2>VDA 5050 Order Envelope</h2>
          <pre className="math-matrix">{JSON.stringify(vdaHeader, null, 2)}</pre>
        </article>
      </div>
    </section>
  );
}

export interface PhysicalAuthorizationRequest {
  readonly operatorId: string;
  readonly estopVerified: boolean;
  readonly wheelsRaisedOrClear: boolean;
  readonly watchdogTimeoutMs: number;
  readonly nativeAgentConnected: boolean;
}

export interface PhysicalGateDecision {
  readonly authorized: boolean;
  readonly blockers: readonly string[];
}

/**
 * M27 Real Robot Integration Safety Gate:
 * Physical actuation is never armed without explicit operator ID, independent E-Stop,
 * clear workspace, bounded watchdog, and a live native ROS 2 agent.
 */
export function evaluatePhysicalSafetyGate(req: PhysicalAuthorizationRequest): PhysicalGateDecision {
  const blockers: string[] = [];
  if (!req.operatorId.trim()) blockers.push('Authenticated operator ID is required.');
  if (!req.estopVerified) blockers.push('Independent hardware E-Stop must be verified.');
  if (!req.wheelsRaisedOrClear) blockers.push('Robot wheels must be raised or test zone cleared.');
  if (req.watchdogTimeoutMs <= 0 || req.watchdogTimeoutMs > 500) {
    blockers.push('Command watchdog timeout must be between 1 ms and 500 ms.');
  }
  if (!req.nativeAgentConnected) blockers.push('Native ROS 2 hardware bridge is not connected.');

  return {
    authorized: blockers.length === 0,
    blockers,
  };
}

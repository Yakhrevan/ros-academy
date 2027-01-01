export interface BmsTelemetry {
  readonly packVoltageV: number;
  readonly currentAmps: number;
  readonly maxCellTempC: number;
  readonly socPct: number;
}

export interface BmsAssessment {
  readonly state: 'NORMAL' | 'WARNING' | 'FAULT_CUTOFF';
  readonly powerWatts: number;
  readonly reason: string;
}

export function evaluateBmsTelemetry(bms: BmsTelemetry): BmsAssessment {
  const powerWatts = bms.packVoltageV * bms.currentAmps;
  if (bms.maxCellTempC >= 60 || bms.packVoltageV < 38 || bms.socPct <= 5) {
    return {
      state: 'FAULT_CUTOFF',
      powerWatts,
      reason: 'Critical thermal, under-voltage, or deep-discharge threshold reached; isolate drive bus.',
    };
  }
  if (bms.maxCellTempC >= 48 || bms.socPct <= 15) {
    return {
      state: 'WARNING',
      powerWatts,
      reason: 'Return AMR to charging dock and reduce peak acceleration.',
    };
  }
  return {
    state: 'NORMAL',
    powerWatts,
    reason: 'Pack voltage, temperature, and SoC within nominal industrial limits.',
  };
}

export interface SafetyInterlockInputs {
  readonly estopPressed: boolean;
  readonly stoActive: boolean;
  readonly lidarSafetyZoneClear: boolean;
  readonly plcHeartbeatOk: boolean;
}

export function evaluateSafetyInterlock(
  inputs: SafetyInterlockInputs,
): { readonly mode: 'OPERATIONAL' | 'SAFE_TORQUE_OFF'; readonly reason: string } {
  if (inputs.estopPressed) return { mode: 'SAFE_TORQUE_OFF', reason: 'Physical E-Stop engaged.' };
  if (!inputs.stoActive) return { mode: 'SAFE_TORQUE_OFF', reason: 'Drive STO channel not armed.' };
  if (!inputs.plcHeartbeatOk) return { mode: 'SAFE_TORQUE_OFF', reason: 'PLC/Modbus safety heartbeat lost.' };
  if (!inputs.lidarSafetyZoneClear) return { mode: 'SAFE_TORQUE_OFF', reason: 'Safety LiDAR protective field intruded.' };
  return { mode: 'OPERATIONAL', reason: 'All independent hardware and PLC safety interlocks satisfied.' };
}

export interface CanFrame {
  readonly idHex: string;
  readonly dlc: number;
  readonly bytes: readonly number[];
}

export interface DecodedMotorTelemetry {
  readonly nodeId: number;
  readonly velocityRadPerSec: number;
  readonly currentAmps: number;
  readonly faultFlags: number;
}

/**
 * Decode an 8-byte CAN motor telemetry frame:
 * [0..1] int16 velocity (0.01 rad/s), [2..3] int16 current (0.01 A), [4] fault byte.
 */
export function decodeMotorCanFrame(frame: CanFrame): DecodedMotorTelemetry {
  if (frame.bytes.length < 5) {
    throw new Error('Motor telemetry CAN frame requires at least 5 bytes.');
  }
  const toInt16 = (lo: number, hi: number) => {
    const raw = (hi << 8) | (lo & 0xff);
    return raw >= 0x8000 ? raw - 0x10000 : raw;
  };
  const nodeId = parseInt(frame.idHex.replace(/^0x/i, ''), 16) & 0x7f;
  return {
    nodeId,
    velocityRadPerSec: toInt16(frame.bytes[0], frame.bytes[1]) * 0.01,
    currentAmps: toInt16(frame.bytes[2], frame.bytes[3]) * 0.01,
    faultFlags: frame.bytes[4] & 0xff,
  };
}

/**
 * Deterministic MCU command watchdog state machine.
 */
export function evaluateMcuWatchdog(
  msSinceLastCmd: number,
  timeoutMs: number,
  estopActive: boolean,
): 'RUN' | 'SAFE_STOP_TIMEOUT' | 'SAFE_STOP_ESTOP' {
  if (estopActive) return 'SAFE_STOP_ESTOP';
  if (msSinceLastCmd > timeoutMs) return 'SAFE_STOP_TIMEOUT';
  return 'RUN';
}

export interface PidStepConfig {
  readonly setpoint: number;
  readonly kp: number;
  readonly ki: number;
  readonly kd: number;
  readonly dtSec: number;
  readonly durationSec: number;
  readonly uMin: number;
  readonly uMax: number;
  readonly loadDisturbance: number;
  readonly antiWindup: boolean;
}

export interface PidSample {
  readonly t: number;
  readonly setpoint: number;
  readonly measured: number;
  readonly controlU: number;
}

export interface PidStepResult {
  readonly samples: readonly PidSample[];
  readonly maxOvershootPct: number;
  readonly steadyStateError: number;
}

/**
 * Closed-loop discrete PID simulation on a first-order wheel/motor plant:
 * v[k+1] = v[k] + (dt / tau) * (gain * u[k] - v[k] - loadDisturbance)
 */
export function simulatePidStep(cfg: PidStepConfig): PidStepResult {
  const dt = Math.max(0.005, cfg.dtSec);
  const steps = Math.max(10, Math.round(cfg.durationSec / dt));
  const tau = 0.25;
  const plantGain = 1.0;

  let y = 0;
  let integral = 0;
  let prevErr = cfg.setpoint;
  let peak = 0;
  const samples: PidSample[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = Number((i * dt).toFixed(3));
    const err = cfg.setpoint - y;
    const candidateI = integral + err * dt;
    const deriv = i === 0 ? 0 : (err - prevErr) / dt;
    const rawU = cfg.kp * err + cfg.ki * candidateI + cfg.kd * deriv;
    const u = Math.max(cfg.uMin, Math.min(cfg.uMax, rawU));

    if (!cfg.antiWindup || rawU === u || err * rawU <= 0) {
      integral = candidateI;
    }

    samples.push({ t, setpoint: cfg.setpoint, measured: y, controlU: u });
    if (y > peak) peak = y;
    prevErr = err;

    if (i < steps) {
      const disturbance = t >= cfg.durationSec * 0.5 ? cfg.loadDisturbance : 0;
      y += (dt / tau) * (plantGain * u - y - disturbance);
    }
  }

  const last = samples[samples.length - 1];
  const maxOvershootPct =
    cfg.setpoint > 0 ? Math.max(0, ((peak - cfg.setpoint) / cfg.setpoint) * 100) : 0;
  return {
    samples,
    maxOvershootPct,
    steadyStateError: Math.abs(cfg.setpoint - last.measured),
  };
}

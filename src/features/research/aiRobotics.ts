export interface DomainRandomizationProfile {
  readonly frictionRange: readonly [number, number];
  readonly massScaleRange: readonly [number, number];
  readonly cameraLatencyMsRange: readonly [number, number];
  readonly gpuRequired: boolean;
}

export interface SimToRealGapReport {
  readonly simSuccessRate: number;
  readonly realSuccessRate: number;
  readonly transferGapPct: number;
  readonly recommendation: string;
}

export function evaluateSimToRealTransfer(
  simSuccessRate: number,
  realSuccessRate: number,
): SimToRealGapReport {
  const sim = Math.max(0, Math.min(1, simSuccessRate));
  const real = Math.max(0, Math.min(1, realSuccessRate));
  const gapPct = Math.max(0, (sim - real) * 100);
  const recommendation =
    gapPct > 20
      ? 'High sim-to-real gap: widen friction/latency domain randomization and verify SysID.'
      : gapPct > 8
        ? 'Moderate gap: tune sensor noise model and validate actuator saturation limits.'
        : 'Transfer gap within acceptable bounds for controlled bench validation.';
  return {
    simSuccessRate: sim,
    realSuccessRate: real,
    transferGapPct: gapPct,
    recommendation,
  };
}

export const RESEARCH_GPU_REQUIREMENTS: readonly {
  readonly module: string;
  readonly backend: string;
  readonly minVramGb: number;
  readonly optionalNote: string;
}[] = [
  { module: 'GPU RL Locomotion / Navigation', backend: 'Isaac Lab / MJX', minVramGb: 8, optionalNote: 'Optional GPU capability; CPU browser labs remain available.' },
  { module: 'Diffusion / Imitation Policy', backend: 'PyTorch CUDA', minVramGb: 12, optionalNote: 'Requires offline dataset + local GPU workstation.' },
  { module: 'VLA Multimodal Grounding', backend: 'Edge / Workstation GPU', minVramGb: 16, optionalNote: 'Never runs unguarded on physical hardware.' },
];

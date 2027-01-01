export interface TopicStreamReport {
  readonly topic: string;
  readonly expectedHz: number;
  readonly measuredHz: number;
  readonly maxJitterMs: number;
  readonly nonMonotonicCount: number;
  readonly status: 'OK' | 'WARN' | 'ERROR';
}

export function analyzeTopicStream(
  topic: string,
  expectedHz: number,
  timestampsSec: readonly number[],
): TopicStreamReport {
  if (timestampsSec.length < 2) {
    return {
      topic,
      expectedHz,
      measuredHz: 0,
      maxJitterMs: 0,
      nonMonotonicCount: 0,
      status: 'ERROR',
    };
  }

  let nonMonotonicCount = 0;
  const deltas: number[] = [];
  for (let i = 1; i < timestampsSec.length; i++) {
    const dt = timestampsSec[i] - timestampsSec[i - 1];
    if (dt <= 0) nonMonotonicCount++;
    else deltas.push(dt);
  }

  if (deltas.length === 0) {
    return {
      topic,
      expectedHz,
      measuredHz: 0,
      maxJitterMs: 0,
      nonMonotonicCount,
      status: 'ERROR',
    };
  }

  const avgDt = deltas.reduce((acc, d) => acc + d, 0) / deltas.length;
  const measuredHz = avgDt > 0 ? 1 / avgDt : 0;
  const expectedDt = expectedHz > 0 ? 1 / expectedHz : avgDt;
  const maxJitterMs = Math.max(...deltas.map((d) => Math.abs(d - expectedDt) * 1000));

  let status: TopicStreamReport['status'] = 'OK';
  if (nonMonotonicCount > 0 || measuredHz < expectedHz * 0.7) status = 'ERROR';
  else if (measuredHz < expectedHz * 0.9 || maxJitterMs > 25) status = 'WARN';

  return {
    topic,
    expectedHz,
    measuredHz,
    maxJitterMs,
    nonMonotonicCount,
    status,
  };
}

export function generateDiagnosticReportMarkdown(
  streams: readonly TopicStreamReport[],
  tfTreeValid: boolean,
): string {
  const lines = [
    '# ROS Academy Diagnostics Report',
    `- TF2 Tree Consistency: ${tfTreeValid ? 'PASS' : 'FAIL'}`,
    '',
    '| Topic | Expected Hz | Measured Hz | Max Jitter (ms) | Non-monotonic | Status |',
    '| --- | ---: | ---: | ---: | ---: | --- |',
  ];
  for (const s of streams) {
    lines.push(
      `| \`${s.topic}\` | ${s.expectedHz.toFixed(1)} | ${s.measuredHz.toFixed(1)} | ${s.maxJitterMs.toFixed(1)} | ${s.nonMonotonicCount} | **${s.status}** |`,
    );
  }
  return lines.join('\n');
}

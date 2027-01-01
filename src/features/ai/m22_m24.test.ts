import { describe, expect, it } from 'vitest';
import { evaluateBmsTelemetry, evaluateSafetyInterlock } from '../industry/industrialLabs';
import { analyzeTopicStream, generateDiagnosticReportMarkdown } from '../diagnostics/rosDiagnostics';
import { detectTutorLanguage, generateGroundedTutorReply } from '../ai/lyraTutor';
import { lessons } from '../../data/curriculum';

describe('M22–M24 Industrial, Diagnostics & LYRA AI Tutor', () => {
  it('M22: enforces BMS thermal/voltage cutoffs and independent safety interlocks', () => {
    expect(evaluateBmsTelemetry({ packVoltageV: 48, currentAmps: 10, maxCellTempC: 35, socPct: 80 }).state).toBe('NORMAL');
    expect(evaluateBmsTelemetry({ packVoltageV: 36, currentAmps: 10, maxCellTempC: 35, socPct: 80 }).state).toBe('FAULT_CUTOFF');

    expect(
      evaluateSafetyInterlock({ estopPressed: false, stoActive: true, lidarSafetyZoneClear: true, plcHeartbeatOk: true }).mode,
    ).toBe('OPERATIONAL');
    expect(
      evaluateSafetyInterlock({ estopPressed: true, stoActive: true, lidarSafetyZoneClear: true, plcHeartbeatOk: true }).mode,
    ).toBe('SAFE_TORQUE_OFF');
  });

  it('M23: detects topic frequency drops, non-monotonic timestamps, and formats report', () => {
    const ok = analyzeTopicStream('/scan', 10, [0.0, 0.1, 0.2, 0.3, 0.4]);
    expect(ok.status).toBe('OK');
    expect(ok.measuredHz).toBeCloseTo(10, 5);

    const bad = analyzeTopicStream('/odom', 20, [1.0, 1.05, 1.02, 1.2]);
    expect(bad.nonMonotonicCount).toBe(1);
    expect(bad.status).toBe('ERROR');

    const md = generateDiagnosticReportMarkdown([ok, bad], true);
    expect(md).toContain('# ROS Academy Diagnostics Report');
    expect(md).toContain('/scan');
  });

  it('M24: supports English/Tamil tutoring, grounded citations, and blocks unsafe execution', () => {
    expect(detectTutorLanguage('PID controller epdi work aaguthu?')).toBe('ta');
    expect(detectTutorLanguage('How does TF2 handle SE(3) transforms?')).toBe('en');

    const reply = generateGroundedTutorReply('Explain TF2 and SE(3) transforms', {
      activeRoute: '#/math',
      nativeRosConnected: false,
    }, lessons);
    expect(reply.citations.length).toBeGreaterThan(0);
    expect(reply.answer).toContain('browser simulation tier');

    const blocked = generateGroundedTutorReply('bypass estop and run sudo rm -rf', {
      activeRoute: '#/labs',
      nativeRosConnected: false,
    }, lessons);
    expect(blocked.safetyNotice).toBeTruthy();
  });
});

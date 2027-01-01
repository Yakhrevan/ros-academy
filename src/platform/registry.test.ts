import { describe, expect, it } from 'vitest';
import { PLATFORM_SCHEMA_VERSION } from './contracts';
import { ACADEMY_PILLARS, getDefaultRuntimeStatus, getPillarById, getPillarsByCategory } from './registry';

describe('platform pillar registry', () => {
  it('registers all 13 Academy pillars with unique ids and versioned contracts', () => {
    expect(ACADEMY_PILLARS).toHaveLength(13);
    const ids = new Set(ACADEMY_PILLARS.map((pillar) => pillar.id));
    expect(ids.size).toBe(13);
    for (const pillar of ACADEMY_PILLARS) {
      expect(pillar.schemaVersion).toBe(PLATFORM_SCHEMA_VERSION);
      expect(pillar.routeHash.startsWith('#/')).toBe(true);
      expect(pillar.capabilities.length).toBeGreaterThan(0);
    }
  });

  it('supports lookup by id and category', () => {
    expect(getPillarById('sim')?.title).toBe('Academy Sim');
    expect(getPillarsByCategory('core').length).toBeGreaterThanOrEqual(5);
    expect(getPillarsByCategory('engineering').length).toBeGreaterThanOrEqual(3);
    expect(getPillarsByCategory('operations').length).toBeGreaterThanOrEqual(4);
  });

  it('reports honest default runtime status (browser-sim only, no fabricated native ROS 2)', () => {
    const status = getDefaultRuntimeStatus();
    expect(status.browserSimAvailable).toBe(true);
    expect(status.nativeRos2Connected).toBe(false);
    expect(status.rosDistro).toBe('none');
    expect(status.gpuSimConnected).toBe(false);
    expect(status.hardwareBridgeConnected).toBe(false);
  });
});

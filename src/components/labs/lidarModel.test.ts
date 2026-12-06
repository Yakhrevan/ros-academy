import { describe, expect, it } from 'vitest';
import { firstReturn, LIDAR_SCENES, simulateScan } from './lidarModel';

describe('ideal LiDAR', () => {
  it('takes the nearest hit, independent of obstacle order', () => {
    expect(firstReturn(0, 5, [...LIDAR_SCENES.occlusion].reverse())).toBe(2);
  });

  it('separates a hit at the range limit from no return', () => {
    expect(firstReturn(0, 3, LIDAR_SCENES.aisle)).toBe(3);
    expect(firstReturn(0, 2.99, LIDAR_SCENES.aisle)).toBeNull();
    expect(firstReturn(0, 3, LIDAR_SCENES.clear)).toBeNull();
  });

  it('rejects boxes behind the origin and rays parallel to and outside a slab', () => {
    expect(firstReturn(Math.PI, 5, LIDAR_SCENES.aisle)).toBeNull();
  });

  it('keeps a boundary hit and returns zero when starting inside a box', () => {
    expect(firstReturn(0, 4, [{ minX: 2, maxX: 3, minY: 0, maxY: 1 }])).toBe(2);
    expect(firstReturn(0, 4, [{ minX: -1, maxX: 1, minY: -1, maxY: 1 }])).toBe(0);
  });

  it('rotates the local bearings into the world and keeps both FOV endpoints', () => {
    const beams = simulateScan(90, 5, LIDAR_SCENES.aisle);
    expect(beams).toHaveLength(13);
    expect(beams[0]).toMatchObject({ bearing: -90, range: 3, x: 3, y: 0 });
    expect(beams[6]).toMatchObject({ bearing: 0, range: 2, y: 2 });
    expect(beams[12]).toMatchObject({ bearing: 90, range: null, x: -5 });
  });

  it('does not mutate scenarios and produces a repeatable empty scan', () => {
    const a = simulateScan(15, 4, LIDAR_SCENES.clear);
    expect(a.every(({ range }) => range === null)).toBe(true);
    expect(a).toEqual(simulateScan(15, 4, LIDAR_SCENES.clear));
  });
});

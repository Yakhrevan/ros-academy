import { describe, expect, it } from 'vitest';
import { addObservation, emptyOccupancy, MAP_WIDTH } from './occupancyMapping';

const at = (x: number, y: number) => y * MAP_WIDTH + x;

describe('ideal occupancy mapping', () => {
  it('starts with all 45 cells unknown', () => {
    expect(emptyOccupancy()).toEqual(Array(45).fill('unknown'));
  });
  it('marks free along a ray, then the hit, but never behind it', () => {
    const west = addObservation(emptyOccupancy(), 'west');
    expect(west[at(1, 2)]).toBe('free');
    expect(west[at(3, 2)]).toBe('free');
    expect(west[at(4, 2)]).toBe('occupied');
    expect(west[at(5, 2)]).toBe('unknown');
  });
  it('accumulates independent views without mutating the previous map', () => {
    const west = addObservation(emptyOccupancy(), 'west');
    const both = addObservation(west, 'east');
    expect(west[at(5, 2)]).toBe('unknown');
    expect(both[at(5, 2)]).toBe('free');
    expect(both[at(3, 2)]).toBe('free');
    expect(both[at(4, 2)]).toBe('occupied');
    expect(both[at(0, 0)]).toBe('unknown');
    expect(addObservation(addObservation(emptyOccupancy(), 'east'), 'west')).toEqual(both);
  });
  it('keeps repeated views idempotent and stops open rays at range or map edge', () => {
    const west = addObservation(emptyOccupancy(), 'west', []);
    expect(west).toHaveLength(45);
    expect(west[at(0, 2)]).toBe('free');
    expect(west[at(5, 2)]).toBe('free');
    expect(west[at(6, 2)]).toBe('unknown');
    expect(addObservation(west, 'west', [])).toEqual(west);
  });
  it('does not reveal a second obstacle shadowed by the first', () => {
    const west = addObservation(emptyOccupancy(), 'west', [[3, 2], [4, 2]]);
    expect(west[at(3, 2)]).toBe('occupied');
    expect(west[at(4, 2)]).toBe('unknown');
  });
});

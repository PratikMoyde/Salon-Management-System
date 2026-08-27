import { describe, expect, it } from 'vitest';
import { haversineDistanceMeters } from '../src/utils/haversine.util.js';

describe('haversineDistanceMeters', () => {
  it('returns 0 for identical coordinates', () => {
    expect(haversineDistanceMeters(19.076, 72.8777, 19.076, 72.8777)).toBe(0);
  });

  /**
   * ~111.32 m per 0.001° latitude near the equator / tropics.
   * 0.001° north of (19.076, 72.8777) ≈ 111 m (tolerance ±5%).
   */
  it('matches known short north offset (~111m per 0.001° lat)', () => {
    const lat = 19.076;
    const lng = 72.8777;
    const d = haversineDistanceMeters(lat, lng, lat + 0.001, lng);
    expect(d).toBeGreaterThan(110);
    expect(d).toBeLessThan(112.5);
  });

  it('is symmetric', () => {
    const a = haversineDistanceMeters(19.076, 72.8777, 19.08, 72.88);
    const b = haversineDistanceMeters(19.08, 72.88, 19.076, 72.8777);
    expect(Math.abs(a - b)).toBeLessThan(0.01);
  });
});

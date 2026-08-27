import { describe, expect, it } from 'vitest';
import { intervalsOverlap, isWithinWorkingHours } from '../src/utils/time.util.js';

describe('time utils — overlap', () => {
  it('detects partial overlap', () => {
    expect(intervalsOverlap('10:00', '11:00', '10:30', '11:30')).toBe(true);
  });

  it('allows back-to-back non-overlapping slots', () => {
    expect(intervalsOverlap('10:00', '10:30', '10:30', '11:00')).toBe(false);
  });

  it('detects containment overlap', () => {
    expect(intervalsOverlap('10:00', '12:00', '10:30', '11:00')).toBe(true);
  });
});

describe('time utils — working hours', () => {
  it('accepts fully inside hours', () => {
    expect(isWithinWorkingHours('10:00', '10:30', '09:00', '20:00')).toBe(true);
  });

  it('rejects ending after close', () => {
    expect(isWithinWorkingHours('19:30', '20:30', '09:00', '20:00')).toBe(false);
  });

  it('rejects starting before open', () => {
    expect(isWithinWorkingHours('08:30', '09:00', '09:00', '20:00')).toBe(false);
  });
});

import { planPrice } from '@/utils/plan.utils';
import { describe, expect, it } from 'vitest';

describe('plan.utils', () => {
  it('reads price from the backend plan payload', () => {
    expect(planPrice({ price: 50 })).toBe(50);
    expect(planPrice({ price: 0 })).toBe(0);
    expect(planPrice(null)).toBeNull();
    expect(planPrice({})).toBeNull();
  });
});

export function planPrice(plan: { price?: number } | null | undefined): number | null {
  if (!plan || typeof plan.price !== 'number') return null;
  return plan.price;
}

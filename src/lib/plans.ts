export const PLANS = {
  free: { status: 1, price: 0, linksLimit: 2, clicksLimit: 500, analytics: false },
  standard: { status: 2, price: 9, linksLimit: 10, clicksLimit: 10_000, analytics: false },
  advanced: { status: 3, price: 19, linksLimit: 50, clicksLimit: 300_000, analytics: true },
  unlimited: { status: 4, price: 59, linksLimit: -1, clicksLimit: -1, analytics: true },
  lifetime: { status: 5, price: 3, linksLimit: 7, clicksLimit: 70_000, analytics: true },
} as const;
export type PlanCode = keyof typeof PLANS;
export function isPlanCode(value: string): value is PlanCode { return Object.prototype.hasOwnProperty.call(PLANS, value); }

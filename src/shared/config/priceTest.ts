/**
 * Album price test (owner, 2026-12-07): three price sets run side by side.
 * Each visitor's browser is assigned one arm at random and keeps it; the arm
 * travels with the payment request and is stamped on the event the first time
 * it is priced, so a couple is always charged the price they were shown.
 *
 * Arm prices replace the Packages-screen price ONLY for the three album
 * packages below. פלאש+ is not part of the test.
 *
 * To end the test: set ENABLED to false (prices fall back to the Packages
 * screen) and redeploy. Events already stamped keep their arm in the database
 * for the report; they are charged the normal price after the test ends.
 */

export const PRICE_TEST_ENABLED = true;
export const PRICE_TEST_NAME = 'album-price-2026-12';

export type PriceArm = 'a' | 'b' | 'c';

// Keys as in the Packages collection: morning_after = האוספת,
// here_i_am = החכמה, unlimited = המושלמת.
export const PRICE_ARMS: Record<PriceArm, Record<string, number>> = {
  a: { morning_after: 299, here_i_am: 449, unlimited: 649 },
  b: { morning_after: 199, here_i_am: 299, unlimited: 449 },
  c: { morning_after: 149, here_i_am: 199, unlimited: 249 },
};

export const isPriceArm = (value: unknown): value is PriceArm =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(PRICE_ARMS, value);

/**
 * Launch-sale framing (owner, 2026-12-07): until this instant every arm shows
 * its package's normal (Packages-screen) price struck through above the test
 * price, labelled מחיר השקה. Israeli consumer protection requires a struck
 * price to be one really charged and a sale to really end, so after this date
 * the strike and label disappear on their own (prices stay at the arm's).
 */
export const LAUNCH_SALE_ENDS = new Date('2026-12-31T23:59:59+02:00');
export const LAUNCH_SALE_ENDS_LABEL = '31.12';
export const launchSaleActive = (now = new Date()): boolean =>
  PRICE_TEST_ENABLED && now.getTime() <= LAUNCH_SALE_ENDS.getTime();

/**
 * During the test a fixed-amount (₪) coupon or gift card takes off at most 30%
 * of the package price (owner, 2026-12-07): a ₪150 guest gift card would
 * otherwise make the ₪149 package free and distort the result. Percent
 * coupons are unchanged. Mirrored in the frontend's lib/priceTest.ts.
 */
export const FIXED_COUPON_CAP = 0.3;

export const capFixedDiscount = (fixed: number, price: number, arm: unknown): number => {
  if (!PRICE_TEST_ENABLED || !isPriceArm(arm)) return fixed;
  return Math.min(fixed, Math.round(price * FIXED_COUPON_CAP));
};

/** The test price for this package in this arm, or undefined to use the normal price. */
export const armPrice = (arm: unknown, packageKey?: string | null): number | undefined => {
  if (!PRICE_TEST_ENABLED || !isPriceArm(arm) || !packageKey) return undefined;
  return PRICE_ARMS[arm][packageKey];
};

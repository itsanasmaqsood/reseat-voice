/**
 * Money, in paise.
 *
 * Rupees as floating-point `number` survives a demo and fails an audit: ₹0.1 +
 * ₹0.2 is not ₹0.3, and a ledger that has to balance cannot afford that. Every
 * amount in the product is an integer count of paise from here on, and the only
 * place a fraction is allowed to exist is the moment of conversion, which
 * happens exactly once, below.
 */

/** An integer number of paise. Never a rupee, never a float. */
export type Paise = number

export const PAISE_PER_RUPEE = 100

/**
 * Rupees in, paise out.
 *
 * Rounds half away from zero, which is what a person expects when they see a
 * price rounded up rather than to-even. Fixtures are written in rupees because
 * that is how a fare is quoted; this is the boundary they cross.
 */
export function rupeesToPaise(rupees: number): Paise {
  return Math.round(rupees * PAISE_PER_RUPEE)
}

/** For display and for comparing against a rupee-denominated rule. */
export function paiseToRupees(p: Paise): number {
  return p / PAISE_PER_RUPEE
}

/**
 * The one rounding rule.
 *
 * A percentage of a fare is almost never a whole number of paise. Rounding is
 * stated here rather than left to each call site, so two components computing
 * "40% of the fare" cannot disagree by a paisa and leave the ledger unbalanced.
 */
export function pct(amount: Paise, fraction: number): Paise {
  return Math.round(amount * fraction)
}

/** ₹1,10,000 — Indian digit grouping, whole rupees, everywhere. */
export function formatPaise(p: Paise): string {
  return '₹' + Math.round(paiseToRupees(p)).toLocaleString('en-IN')
}

/**
 * Whole rupees, with paise shown only when there are any.
 *
 * The ledger view needs this. A citizen-facing screen does not, and uses
 * `formatPaise` instead — a refund quoted as "₹900.00" reads like a bank
 * statement, not like an answer.
 */
export function formatPaiseExact(p: Paise): string {
  const sign = p < 0 ? '-' : ''
  const abs = Math.abs(p)
  const whole = Math.floor(abs / PAISE_PER_RUPEE)
  const rem = abs % PAISE_PER_RUPEE
  const body = whole.toLocaleString('en-IN')
  return sign + '₹' + (rem ? `${body}.${String(rem).padStart(2, '0')}` : body)
}

export function sum(amounts: Paise[]): Paise {
  return amounts.reduce((a, b) => a + b, 0)
}

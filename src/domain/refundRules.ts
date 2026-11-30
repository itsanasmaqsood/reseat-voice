/**
 * What a passenger gets back today, under the rules that actually exist.
 *
 * This is the only file in the product that restates published policy. Keeping
 * it separate from pricing.ts is the point: everything here is verifiable,
 * everything there is a proposal. The UI labels them differently for the same
 * reason.
 *
 * Sources:
 *  - Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015
 *  - IRCTC published cancellation & refund rules
 *    https://contents.irctc.co.in/en/CancellationRulesforIRCTCTrain.pdf
 */

import type { CoachClass, Quota } from './types'

const HOUR = 3_600_000

/** Flat per-passenger charge when cancelling more than 48h before departure. */
export const FLAT_CANCELLATION_CHARGE: Record<CoachClass, number> = {
  '1A': 240,
  '2A': 200,
  '3A': 180,
  CC: 180,
  SL: 120,
  '2S': 60,
}

export const CLASS_NAME: Record<CoachClass, string> = {
  '1A': 'AC First Class',
  '2A': 'AC 2 Tier',
  '3A': 'AC 3 Tier',
  CC: 'AC Chair Car',
  SL: 'Sleeper',
  '2S': 'Second Sitting',
}

export const CLASS_SHORT: Record<CoachClass, string> = {
  '1A': '1A',
  '2A': '2A',
  '3A': '3A',
  CC: 'CC',
  SL: 'SL',
  '2S': '2S',
}

export interface RefundVerdict {
  /** Rupees returned if the passenger cancels right now. */
  refund: number
  /** Rupees forfeited. */
  forfeited: number
  /** Shown to the passenger verbatim — plain language, no jargon. */
  reason: string
  /** The rule that produced this number, for anyone who wants to check. */
  rule: string
  /** True when nothing at all comes back. */
  isTotalLoss: boolean
}

/**
 * The number this entire product argues with.
 *
 * Computed rather than stored, so it stays correct as the countdown runs down
 * and so nobody can quietly tune it to make the pitch look better.
 */
export function refundIfCancelledNow(args: {
  fare: number
  klass: CoachClass
  quota: Quota
  msToDeparture: number
}): RefundVerdict {
  const { fare, klass, quota, msToDeparture } = args
  const hours = msToDeparture / HOUR

  const verdict = (refund: number, reason: string, rule: string): RefundVerdict => {
    const r = Math.max(0, Math.round(refund))
    return {
      refund: r,
      forfeited: Math.max(0, Math.round(fare - r)),
      reason,
      rule,
      isTotalLoss: r <= 0,
    }
  }

  // The sharpest case, and the one this product exists for: a confirmed Tatkal
  // ticket returns nothing at all, however much notice the passenger gives.
  if (quota === 'TATKAL') {
    return verdict(
      0,
      'Confirmed Tatkal tickets are not refunded when you cancel, however early you do it.',
      'IRCTC Tatkal rules — no refund on a confirmed Tatkal ticket',
    )
  }

  if (hours <= 0) {
    return verdict(
      0,
      'The train has already departed. Confirmed tickets are not refunded after departure.',
      'Refund Rules 2015 — no refund after scheduled departure',
    )
  }

  if (hours < 4) {
    return verdict(
      0,
      'Cancelling less than 4 hours before departure returns nothing on a confirmed ticket.',
      'Refund Rules 2015 — nil refund inside 4 hours',
    )
  }

  if (hours < 12) {
    return verdict(
      fare * 0.5,
      'Between 12 and 4 hours before departure, half the fare is deducted.',
      'Refund Rules 2015 — 50% deduction, 12h to 4h',
    )
  }

  if (hours < 48) {
    return verdict(
      fare * 0.75,
      'Between 48 and 12 hours before departure, a quarter of the fare is deducted.',
      'Refund Rules 2015 — 25% deduction, 48h to 12h',
    )
  }

  const flat = FLAT_CANCELLATION_CHARGE[klass]
  return verdict(
    fare - flat,
    `More than 48 hours before departure, a flat ₹${flat} is deducted for ${CLASS_NAME[klass]}.`,
    'Refund Rules 2015 — flat cancellation charge beyond 48h',
  )
}

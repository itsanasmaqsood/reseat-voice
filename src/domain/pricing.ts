/**
 * Prototype economics.
 *
 * Nothing here is published railway policy. It is a proposal for how handing a
 * seat back could be priced, and the interface labels every number it produces
 * as an example value. Kept apart from refundRules.ts on purpose — that file
 * states what is true, this one states what we suggest.
 *
 * The model has exactly three parties and one sentence each:
 *
 *   The person who can't travel   gets their full fare back.
 *   The person who needs a seat   pays the fare plus a capped amount.
 *   The railway                   keeps that capped amount.
 *
 * Two rules hold it together:
 *
 *  1. Nobody can end up worse off than cancelling. The guaranteed floor is
 *     always the statutory refund, so handing a seat back is never a gamble.
 *  2. The price is capped. An uncapped price on scarce seats is surge pricing
 *     however it is described, and this must never read that way.
 */

import { refundIfCancelledNow } from './refundRules'
import type { CoachClass, Quota } from './types'

const HOUR = 3_600_000

/** Hard ceiling on how far above the standard fare a handed-back seat may go. */
export const MAX_UPLIFT = 0.4

/** Amounts shown to people are always round. */
function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step
}

export interface SeatPrice {
  /** What the seat normally costs. */
  standardFare: number
  /** Added on top, under the cap. Goes to the railway in full. */
  upliftAmount: number
  /** What the person taking the seat pays in total. */
  price: number
  /** Uplift as a fraction, for display. */
  upliftRate: number
  /** True when urgency pushed the uplift into the ceiling. */
  atCap: boolean
  /** Plain-language reason the price is what it is. */
  reason: string
}

/**
 * What a handed-back seat costs the person who takes it.
 *
 * The uplift tracks how close departure is, because that is when the seat is
 * worth most. It steps rather than sliding continuously, so two people looking
 * a minute apart see the same price and nobody feels gamed.
 */
export function seatPrice(args: {
  standardFare: number
  msToDeparture: number
}): SeatPrice {
  const { standardFare, msToDeparture } = args
  const hours = msToDeparture / HOUR

  const band =
    hours < 6
      ? { rate: 0.36, reason: 'Handed back close to departure, when seats are hardest to find.' }
      : hours < 24
        ? { rate: 0.24, reason: 'Handed back within a day of departure.' }
        : hours < 72
          ? { rate: 0.12, reason: 'Handed back within three days of departure.' }
          : { rate: 0.05, reason: 'Handed back well ahead of departure.' }

  const upliftRate = Math.min(MAX_UPLIFT, band.rate)
  const price = roundTo(standardFare * (1 + upliftRate), 10)

  return {
    standardFare,
    upliftAmount: price - standardFare,
    price,
    upliftRate,
    atCap: upliftRate >= MAX_UPLIFT,
    reason: band.reason,
  }
}

export interface HandBackOutcome {
  /** Paid whatever happens — equal to the statutory refund, by design. */
  guaranteed: number
  /** The rest of the fare, paid only if someone takes the seat. */
  contingent: number
  /** guaranteed + contingent. Always the full fare. */
  best: number
  /** The statutory verdict the floor came from. */
  statutory: ReturnType<typeof refundIfCancelledNow>
}

/**
 * What handing a seat back is worth, split into the part we can promise and
 * the part we cannot.
 *
 * The best case is exactly the fare that was paid — never a rupee more. This
 * returns money; it does not create a trade. Nobody can profit from a booking.
 */
export function handBackOutcome(args: {
  fare: number
  klass: CoachClass
  quota: Quota
  msToDeparture: number
}): HandBackOutcome {
  const statutory = refundIfCancelledNow(args)
  const guaranteed = statutory.refund
  // Tops the passenger up to the full fare when the seat is taken.
  const contingent = Math.max(0, args.fare - guaranteed)
  return {
    guaranteed,
    contingent,
    best: guaranteed + contingent,
    statutory,
  }
}

/**
 * Where the money goes on one reallocated seat.
 *
 * Every rupee is accounted for, because a product that moves money between two
 * strangers has to be able to show this on one line each.
 */
export function settlement(args: { fare: number; price: number }) {
  return {
    /** What the person taking the seat pays. */
    paidIn: args.price,
    /** What the person who handed it back receives. */
    returnedToPassenger: args.fare,
    /** What the railway keeps. Entirely new revenue it does not earn today. */
    railwayKeeps: Math.max(0, args.price - args.fare),
  }
}

/** ₹1,10,000 — Indian digit grouping, no decimals, everywhere. */
export function rupees(value: number): string {
  return '₹' + Math.round(value).toLocaleString('en-IN')
}

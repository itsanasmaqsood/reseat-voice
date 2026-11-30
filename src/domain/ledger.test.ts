import { describe, expect, it } from 'vitest'
import { rupeesToPaise, formatPaise, pct } from './money'
import {
  available,
  balances,
  emptySettlement,
  newPilotBudget,
  payableToPassenger,
  quote,
  reserve,
  settle,
  netFor,
} from './ledger'

/**
 * The canonical fixture from the brief. Synthetic, not a published tariff.
 *
 *   F  original refundable fare   ₹1,200
 *   R  ordinary refund             ₹900
 *   T  pilot benefit               ₹300   (only under the proposed pilot)
 *   payout                       ₹1,200
 */
const F = rupeesToPaise(1200)
const R = rupeesToPaise(900)
const T = rupeesToPaise(300)

const NOW = 1_757_000_000_000

describe('money', () => {
  it('keeps rupees exact by never leaving integer paise', () => {
    // The float this replaces: 0.1 + 0.2 !== 0.3
    expect(rupeesToPaise(0.1) + rupeesToPaise(0.2)).toBe(rupeesToPaise(0.3))
  })

  it('rounds a percentage once, in one place', () => {
    expect(pct(rupeesToPaise(1200), 0.4)).toBe(rupeesToPaise(480))
    // 33.33% of ₹1,200 is ₹399.96 — kept to the paisa, not silently truncated.
    expect(pct(rupeesToPaise(1200), 0.3333)).toBe(39996)
  })

  it('formats whole rupees with Indian grouping', () => {
    expect(formatPaise(rupeesToPaise(110000))).toBe('₹1,10,000')
  })
})

describe('pilot budget', () => {
  it('refuses an offer it cannot cover, rather than partly covering it', () => {
    const b = newPilotBudget(rupeesToPaise(200))
    const r = reserve(b, T)
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.reason).toBe('EXHAUSTED')
      expect(r.shortfall).toBe(rupeesToPaise(100))
    }
    // Nothing was held against a promise that was not made.
    expect(available(b)).toBe(rupeesToPaise(200))
  })

  it('holds money at the moment of the offer, not at payment', () => {
    const b = newPilotBudget(rupeesToPaise(1000))
    const r = reserve(b, T)
    expect(r.ok).toBe(true)
    if (r.ok) expect(available(r.budget)).toBe(rupeesToPaise(700))
  })

  it('offers nothing when the pilot is switched off', () => {
    const b = newPilotBudget(rupeesToPaise(1000), false)
    const r = reserve(b, T)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toBe('DISABLED')
  })
})

describe('quote — who actually funds the top-up', () => {
  it('scenario 9: an already-paid recipient is not charged, and not counted as new revenue', () => {
    const q = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      budget: newPilotBudget(rupeesToPaise(10000)),
    })

    // This is the defect a review found: no new money enters here.
    expect(q.fareCollected).toBe(0)
    expect(q.railwayRetains).toBe(0)

    // And the top-up is therefore funded by the pilot, or not at all.
    expect(q.pilotBenefit).toBe(T)
    expect(q.total).toBe(F)
    expect(q.isFullFare).toBe(true)
    // The budget is genuinely committed, not notionally available.
    expect(available(q.budget)).toBe(rupeesToPaise(10000) - T)
  })

  it('a new booker brings money in, and the uplift stays with the railway', () => {
    const paid = rupeesToPaise(1680) // fare + 40%
    const q = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: false,
      newBookerPays: paid,
      budget: newPilotBudget(rupeesToPaise(10000)),
    })

    expect(q.fareCollected).toBe(paid)
    expect(q.railwayRetains).toBe(rupeesToPaise(480))
    expect(q.total).toBe(F)
  })

  it('scenario 8: no pilot budget means no extra refund is promised', () => {
    const q = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      budget: newPilotBudget(rupeesToPaise(10000), false),
    })

    expect(q.pilotBenefit).toBe(0)
    expect(q.total).toBe(R)
    // The screen must not be able to claim full fare from this quote.
    expect(q.isFullFare).toBe(false)
    expect(q.benefitUnavailable).toBe('DISABLED')
  })

  it('an exhausted budget degrades to the ordinary refund, and says which', () => {
    const q = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      budget: newPilotBudget(rupeesToPaise(100)),
    })

    expect(q.pilotBenefit).toBe(0)
    expect(q.total).toBe(R)
    expect(q.isFullFare).toBe(false)
    expect(q.benefitUnavailable).toBe('EXHAUSTED')
  })

  it('scenario 7: no recipient at all still leaves the ordinary refund intact', () => {
    const q = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      newBookerPays: 0,
      budget: newPilotBudget(0),
    })
    expect(q.ordinaryRefund).toBe(R)
    expect(q.total).toBe(R)
  })
})

describe('settlement', () => {
  const q = () =>
    quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: false,
      newBookerPays: rupeesToPaise(1680),
      budget: newPilotBudget(rupeesToPaise(10000)),
    })

  it('balances: every entry in and out sums to zero', () => {
    const s = settle(emptySettlement(newPilotBudget(0)), 'RS-1', q(), NOW)
    expect(balances(s)).toBe(true)
  })

  it('splits what the passenger is owed by funding source', () => {
    const s = settle(emptySettlement(newPilotBudget(0)), 'RS-1', q(), NOW)
    const p = payableToPassenger(s)
    expect(p.statutory).toBe(R)
    expect(p.pilot).toBe(T)
    expect(p.total).toBe(F)
  })

  it('scenario 5: a duplicate callback has no second effect', () => {
    const first = settle(emptySettlement(newPilotBudget(0)), 'RS-1', q(), NOW)
    const second = settle(first, 'RS-1', q(), NOW + 5000)

    expect(second).toBe(first)
    expect(payableToPassenger(second).total).toBe(F)
    expect(second.entries.length).toBe(first.entries.length)
  })

  it('names the funding source of every entry it writes', () => {
    const s = settle(emptySettlement(newPilotBudget(0)), 'RS-1', q(), NOW)
    for (const e of s.entries) {
      expect(e.source).toBeTruthy()
      expect(e.reason.length).toBeGreaterThan(20)
    }
  })

  it('says plainly when no new fare was collected', () => {
    const alreadyPaid = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      budget: newPilotBudget(rupeesToPaise(10000)),
    })
    const s = settle(emptySettlement(newPilotBudget(0)), 'RS-2', alreadyPaid, NOW)
    // Nothing was collected, so there is no FARE_COLLECTED entry to mislead with.
    expect(s.entries.some((e) => e.kind === 'FARE_COLLECTED')).toBe(false)
    expect(netFor(s, 'RECIPIENT_PASSENGER')).toBe(0)
    expect(balances(s)).toBe(true)
  })

  it('honours a benefit already committed after the pilot is switched off', () => {
    const budget = newPilotBudget(rupeesToPaise(1000))
    const committed = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      budget,
    })
    expect(committed.pilotBenefit).toBe(T)

    // The pilot is switched off after the offer was made.
    const afterwards = { ...committed.budget, enabled: false }
    const s = settle(emptySettlement(afterwards), 'RS-3', committed, NOW)

    // The commitment stands. Switching the pilot off stops new offers only.
    expect(payableToPassenger(s).pilot).toBe(T)
    expect(payableToPassenger(s).total).toBe(F)

    // But a fresh quote from the same budget now offers nothing.
    const fresh = quote({
      fare: F,
      ordinaryRefund: R,
      recipientAlreadyPaid: true,
      budget: afterwards,
    })
    expect(fresh.pilotBenefit).toBe(0)
    expect(fresh.isFullFare).toBe(false)
  })
})

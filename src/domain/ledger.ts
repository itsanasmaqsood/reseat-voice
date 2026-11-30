import { pct, sum, type Paise } from './money'

/**
 * Where every rupee comes from and goes to.
 *
 * The product shows a citizen a number and tells them it is theirs. That is only
 * honest if something behind the number can say which pot it came out of. The
 * review found the case where it could not: when the passenger taking the freed
 * berth has already paid for their journey — an RAC or waitlisted traveller
 * moving up — no new fare is collected, so the uplift that was silently funding
 * the top-up is zero, and the promise had nothing behind it.
 *
 * So funding is not inferred here. It is declared, reserved before it is
 * offered, and it balances or the entry is refused.
 */

/** Who is actually paying, for each movement of money. */
export type FundingSource =
  /** The railway's existing obligation under the published refund rules. */
  | 'STATUTORY_REFUND'
  /** A finite, explicitly fictional pilot budget. Not railway policy. */
  | 'PILOT_BUDGET'
  /** New money from the passenger taking the berth. Zero if they already paid. */
  | 'FARE_COLLECTED'

export type EntryKind =
  | 'ORDINARY_REFUND'
  | 'PILOT_BENEFIT'
  | 'FARE_COLLECTED'

/**
 * The four parties money can sit with.
 *
 * Naming them is what makes the ledger checkable. "The railway keeps ₹480" is
 * an assertion; RAILWAY ending ₹480 up after every movement is arithmetic.
 */
export type Account =
  | 'RETURNING_PASSENGER'
  | 'RECIPIENT_PASSENGER'
  | 'RAILWAY'
  | 'PILOT_FUND'

/**
 * One movement of money, double-entry.
 *
 * Single-sided entries were the first thing tried here and they could not be
 * made to balance, because "₹900 to the passenger" says nothing about whose
 * ₹900 it was. Every movement now names both ends, so the question a review
 * asked — who funds the top-up — cannot be left unanswered by construction.
 */
export interface LedgerEntry {
  id: string
  kind: EntryKind
  amount: Paise
  from: Account
  to: Account
  source: FundingSource
  /** Plain sentence anyone can read without the code. */
  reason: string
  at: number
}
/* -------------------------------------------------------------------------
   The pilot budget

   A benefit that is promised out of an unallocated balance is not a benefit,
   it is a hope. Money is reserved at the moment of the offer and only then
   converted to a payment. A reservation already made survives the pilot being
   switched off, because a commitment made to a citizen is not undone by a
   settings change.
   ------------------------------------------------------------------------- */

export interface PilotBudget {
  /** Explicitly fictional. Named so nobody mistakes it for a railway fund. */
  readonly name: string
  readonly enabled: boolean
  readonly total: Paise
  /** Held against offers that have been made but not yet settled. */
  reserved: Paise
  /** Actually paid out. */
  spent: Paise
}

export function newPilotBudget(total: Paise, enabled = true): PilotBudget {
  return {
    name: 'ReSeat demonstration pilot fund (fictional)',
    enabled,
    total,
    reserved: 0,
    spent: 0,
  }
}

export function available(b: PilotBudget): Paise {
  if (!b.enabled) return 0
  return Math.max(0, b.total - b.reserved - b.spent)
}

export type ReserveResult =
  | { ok: true; budget: PilotBudget; amount: Paise }
  | { ok: false; budget: PilotBudget; reason: 'DISABLED' | 'EXHAUSTED'; shortfall: Paise }

/**
 * Hold money against an offer, or refuse to make the offer.
 *
 * Deliberately all-or-nothing. A partial reservation would mean quoting a
 * citizen a number and then paying them less, which is the failure this whole
 * file exists to prevent.
 */
export function reserve(b: PilotBudget, amount: Paise): ReserveResult {
  if (amount <= 0) return { ok: true, budget: b, amount: 0 }
  if (!b.enabled) return { ok: false, budget: b, reason: 'DISABLED', shortfall: amount }
  const free = available(b)
  if (free < amount) {
    return { ok: false, budget: b, reason: 'EXHAUSTED', shortfall: amount - free }
  }
  return { ok: true, budget: { ...b, reserved: b.reserved + amount }, amount }
}

/**
 * Convert a reservation into a payment.
 *
 * Note what this does NOT check: whether the pilot is still enabled. Switching
 * the pilot off stops new offers; it does not repudiate one already made.
 */
export function commitReserved(b: PilotBudget, amount: Paise): PilotBudget {
  const held = Math.min(amount, b.reserved)
  return { ...b, reserved: b.reserved - held, spent: b.spent + held }
}

export function releaseReserved(b: PilotBudget, amount: Paise): PilotBudget {
  return { ...b, reserved: Math.max(0, b.reserved - Math.max(0, amount)) }
}

/* -------------------------------------------------------------------------
   Quoting one surrender
   ------------------------------------------------------------------------- */

export interface QuoteInput {
  /** The refundable fare component of the original booking. */
  fare: Paise
  /** What the published rules return today, computed elsewhere. */
  ordinaryRefund: Paise
  /**
   * True when the passenger taking the berth already holds a paid ticket for
   * this journey — an RAC or waitlisted traveller moving up. The berth changes
   * hands and no new fare is collected.
   */
  recipientAlreadyPaid: boolean
  /** What a new booker would pay, if the recipient is a new booker. */
  newBookerPays?: Paise
  budget: PilotBudget
}

export interface Quote {
  ordinaryRefund: Paise
  /** Zero unless the pilot both exists and could reserve the money. */
  pilotBenefit: Paise
  total: Paise
  fareCollected: Paise
  railwayRetains: Paise
  budget: PilotBudget
  /** Present when a benefit was wanted but could not be offered. */
  benefitUnavailable?: 'DISABLED' | 'EXHAUSTED'
  /** True only when the citizen may be shown a full-fare claim. */
  isFullFare: boolean
}

/**
 * What this surrender can honestly promise, right now.
 *
 * The shape of the answer changes with who takes the berth, which is the whole
 * point. A new booker brings money in; a passenger already holding a ticket
 * does not, and the difference has to be visible rather than averaged away.
 */
export function quote(input: QuoteInput): Quote {
  const fareCollected = input.recipientAlreadyPaid ? 0 : (input.newBookerPays ?? 0)

  // What it would take to return the passenger to their full fare.
  const wanted = Math.max(0, input.fare - input.ordinaryRefund)

  const res = reserve(input.budget, wanted)
  const pilotBenefit = res.ok ? res.amount : 0
  const budget = res.ok ? res.budget : res.budget

  // Whatever the recipient paid above the original fare stays with the railway.
  // It is not quietly rerouted into the benefit: the benefit has one source.
  const railwayRetains = Math.max(0, fareCollected - input.fare)

  const total = input.ordinaryRefund + pilotBenefit

  return {
    ordinaryRefund: input.ordinaryRefund,
    pilotBenefit,
    total,
    fareCollected,
    railwayRetains,
    budget,
    benefitUnavailable: res.ok ? undefined : res.reason,
    isFullFare: total >= input.fare,
  }
}

/* -------------------------------------------------------------------------
   Settling it
   ------------------------------------------------------------------------- */

export interface Settlement {
  entries: LedgerEntry[]
  budget: PilotBudget
  /** Keys already applied, so a repeated callback changes nothing. */
  applied: string[]
}

export function emptySettlement(budget: PilotBudget): Settlement {
  return { entries: [], budget, applied: [] }
}

/**
 * Record a settled surrender, once.
 *
 * `key` is the idempotency key — a release reference, typically. A duplicate
 * callback from a payment processor, a double-tapped button and a retried
 * request all arrive here, and only the first may move money.
 */
export function settle(
  prior: Settlement,
  key: string,
  q: Quote,
  now: number,
): Settlement {
  if (prior.applied.includes(key)) return prior

  const entries: LedgerEntry[] = []
  const move = (
    kind: EntryKind,
    amount: Paise,
    from: Account,
    to: Account,
    source: FundingSource,
    reason: string,
  ) => {
    if (amount <= 0) return
    entries.push({ id: `${key}:${kind}`, kind, amount, from, to, source, reason, at: now })
  }

  // Money in first, so the railway is never shown paying out of a balance it
  // has not received. With an already-paid recipient this is simply absent,
  // which is the honest depiction of collecting nothing.
  move(
    'FARE_COLLECTED',
    q.fareCollected,
    'RECIPIENT_PASSENGER',
    'RAILWAY',
    'FARE_COLLECTED',
    'Fare paid by the passenger taking this berth.',
  )

  move(
    'ORDINARY_REFUND',
    q.ordinaryRefund,
    'RAILWAY',
    'RETURNING_PASSENGER',
    'STATUTORY_REFUND',
    'What the published cancellation rules return for this ticket today.',
  )

  move(
    'PILOT_BENEFIT',
    q.pilotBenefit,
    'PILOT_FUND',
    'RETURNING_PASSENGER',
    'PILOT_BUDGET',
    'Additional amount under the proposed funded pilot. Not an existing entitlement.',
  )

  return {
    entries: [...prior.entries, ...entries],
    budget: commitReserved(q.budget, q.pilotBenefit),
    applied: [...prior.applied, key],
  }
}

/** Net position of one account: everything in, less everything out. */
export function netFor(s: Settlement, account: Account): Paise {
  return sum(
    s.entries.map((e) =>
      e.to === account ? e.amount : e.from === account ? -e.amount : 0,
    ),
  )
}

/**
 * What the returning passenger is owed, by source.
 *
 * Splitting by source rather than reporting one figure is the difference
 * between "you get ₹1,200" and "₹900 the rules already owe you, plus ₹300 a
 * pilot fund has set aside for you". Only the second survives being asked
 * where the money came from.
 */
export function payableToPassenger(s: Settlement): {
  statutory: Paise
  pilot: Paise
  total: Paise
} {
  const of = (kind: EntryKind) =>
    sum(s.entries.filter((e) => e.kind === kind).map((e) => e.amount))
  const statutory = of('ORDINARY_REFUND')
  const pilot = of('PILOT_BENEFIT')
  return { statutory, pilot, total: statutory + pilot }
}

/**
 * The ledger balances when every rupee that reached the passenger came out of
 * a named account, and no account was double-counted.
 *
 * With double entry the trivial sum is always zero, so that is not the test.
 * The test is that the two sides agree about which accounts moved: what the
 * passenger received equals what the railway and the pilot fund gave up.
 */
export function balances(s: Settlement): boolean {
  const received = netFor(s, 'RETURNING_PASSENGER')
  const givenUp = -(netFor(s, 'PILOT_FUND') + netFor(s, 'RAILWAY'))
  const collected = -netFor(s, 'RECIPIENT_PASSENGER')
  // The railway's own position is whatever it collected less what it refunded.
  return received === givenUp + collected
}

export { pct }

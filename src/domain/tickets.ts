import type { BookedTicket } from './types'
import { CHART_PREPARATION, DAY, MINUTE } from './time'
import { departureOn, findTrain } from './catalog'
import { refundIfCancelledNow } from './refundRules'
import { rupees } from './pricing'

/**
 * PNR lookup, faked.
 *
 * A real implementation would call the reservation system. This one recognises
 * four demo bookings, and — just as importantly — fails in four distinguishable
 * ways, because "something went wrong" is not an error message anyone can act
 * on.
 *
 * Departures come from the same timetable the search screen uses, so a seat
 * released here shows the identical train and time when it appears in results.
 * No real PNR, passenger or identity document appears anywhere in this file.
 */

/** Seats can no longer be handed back once departure is this close. */
/** Listing closes when the chart is prepared. See CHART_PREPARATION. */
export const RELEASE_CUTOFF = CHART_PREPARATION

type DemoBooking = Omit<BookedTicket, 'departsAt'>

const DEMO_BOOKINGS: DemoBooking[] = [
  {
    // The headline case: a confirmed Tatkal ticket refunds nothing, at any
    // notice, so this one behaves the same whenever the demo is run.
    pnr: '4527891023',
    trainId: 't12925',
    klass: 'SL',
    quota: 'TATKAL',
    coach: 'S7',
    berth: 42,
    fare: 1100,
    passengerName: 'Priya Nair',
    passengerAge: 29,
    gender: 'F',
    bookingStatus: 'CONFIRMED',
  },
  {
    pnr: '6812340099',
    trainId: 't12302',
    klass: '3A',
    quota: 'GENERAL',
    coach: 'B3',
    berth: 18,
    fare: 2290,
    passengerName: 'Rahul Iyer',
    passengerAge: 41,
    gender: 'M',
    bookingStatus: 'CONFIRMED',
  },
  {
    pnr: '8890457711',
    trainId: 't12658',
    klass: '3A',
    quota: 'GENERAL',
    coach: 'B1',
    berth: 7,
    fare: 745,
    passengerName: 'Meera Joshi',
    passengerAge: 34,
    gender: 'F',
    bookingStatus: 'CONFIRMED',
  },
  {
    // A waitlisted booking, which has no seat to give back.
    pnr: '2200110044',
    trainId: 't12951',
    klass: '3A',
    quota: 'GENERAL',
    coach: '—',
    berth: 0,
    fare: 2465,
    passengerName: 'Arun Kulkarni',
    passengerAge: 52,
    gender: 'M',
    bookingStatus: 'WAITLIST',
  },
]

/**
 * The next time this train leaves, far enough ahead to still be releasable.
 *
 * Rolling to tomorrow rather than showing a departure that has already gone
 * keeps every demo booking usable at any hour of the day.
 */
function nextDeparture(trainId: string, now: number): number {
  const train = findTrain(trainId)
  if (!train) return now + DAY
  const today = departureOn(train, now)
  return today - now > RELEASE_CUTOFF + 15 * MINUTE ? today : departureOn(train, now + DAY)
}

/**
 * The demo bookings, with their consequences worked out rather than written
 * down — so the note beside each PNR is always what that booking will actually
 * do when it is opened.
 */
export function demoPnrs(now: number) {
  return DEMO_BOOKINGS.map((b) => {
    const departsAt = nextDeparture(b.trainId, now)
    if (b.bookingStatus !== 'CONFIRMED') {
      return { pnr: b.pnr, name: b.passengerName, note: 'Waitlisted — cannot be handed back' }
    }
    const verdict = refundIfCancelledNow({
      fare: b.fare,
      klass: b.klass,
      quota: b.quota,
      msToDeparture: departsAt - now,
    })
    return {
      pnr: b.pnr,
      name: b.passengerName,
      note: verdict.isTotalLoss
        ? b.quota === 'TATKAL'
          ? 'Confirmed Tatkal — refunds nothing today'
          : 'Departs soon — refunds nothing today'
        : `Confirmed — cancelling returns ${rupees(verdict.refund)}`,
    }
  })
}

export type LookupFailure =
  | 'NOT_FOUND'
  | 'MALFORMED'
  | 'NOT_CONFIRMED'
  | 'DEPARTED'
  | 'TOO_LATE'
  /** Already sitting in the pool, waiting for somebody to take it. */
  | 'ALREADY_LISTED'

export type LookupResult =
  | { ok: true; ticket: BookedTicket }
  | { ok: false; code: LookupFailure; title: string; detail: string }

/** Look up a booking, or explain precisely why it cannot be used. */
export function lookupPnr(input: string, now: number): LookupResult {
  const pnr = input.replace(/\s+/g, '')

  if (!/^\d{10}$/.test(pnr)) {
    return {
      ok: false,
      code: 'MALFORMED',
      title: 'That does not look like a PNR',
      detail:
        'A PNR is exactly 10 digits, with no letters or spaces. Check the number and try again.',
    }
  }

  const match = DEMO_BOOKINGS.find((b) => b.pnr === pnr)
  if (!match) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      title: 'No booking found for this PNR',
      detail:
        'This prototype only recognises its four demo bookings. Pick one from the list below to continue.',
    }
  }

  const departsAt = nextDeparture(match.trainId, now)
  const ticket: BookedTicket = { ...match, departsAt }

  if (match.bookingStatus !== 'CONFIRMED') {
    return {
      ok: false,
      code: 'NOT_CONFIRMED',
      title: 'This booking has no seat to hand back',
      detail:
        'Only a confirmed booking holds a seat. A waitlisted or RAC booking has nothing to hand back, so releasing does not apply.',
    }
  }

  if (departsAt <= now) {
    return {
      ok: false,
      code: 'DEPARTED',
      title: 'This train has already left',
      detail: 'A seat can only be released while the train is still to depart.',
    }
  }

  if (departsAt - now < RELEASE_CUTOFF) {
    return {
      ok: false,
      code: 'TOO_LATE',
      title: 'The chart for this train is already prepared',
      detail:
        'Railways draws up the passenger list about four hours before departure, and after that the list is fixed. A seat can only be handed over while the chart can still be changed.',
    }
  }

  return { ok: true, ticket }
}

/** The signed-in passenger's own bookings, so nobody has to remember a PNR. */
export function myTrips(now: number): BookedTicket[] {
  return DEMO_BOOKINGS.map((b) => ({ ...b, departsAt: nextDeparture(b.trainId, now) }))
}

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Short, unambiguous, quotable over the phone. No I, O, 0 or 1. */
export function releaseReference(): string {
  let out = ''
  for (let i = 0; i < 5; i += 1) {
    out += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)]
  }
  return `RS-${out}`
}

/** Synthetic PNRs start with 9 so they can never be mistaken for a real one. */
export function issuePnr(): string {
  let digits = '9'
  for (let i = 0; i < 9; i += 1) digits += Math.floor(Math.random() * 10)
  return digits
}

let idCounter = 0
export function nextId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${idCounter}-${Math.floor(Math.random() * 1e6).toString(36)}`
}

/** "P•••• N•••" — enough to recognise your own booking, not enough to leak it. */
export function maskName(name: string): string {
  return name
    .split(' ')
    .map((part) => (part.length <= 1 ? part : part[0] + '•'.repeat(Math.min(4, part.length - 1))))
    .join(' ')
}

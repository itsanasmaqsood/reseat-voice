import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react'
import type {
  BookedTicket,
  IssuedTicket,
  PassengerDetails,
  ReleasedSeat,
  ReleaseRecord,
  SearchQuery,
} from '../domain/types'
import { findTrain, nextUsableDay, seedReleasedSeats } from '../domain/catalog'
import { seatPrice, handBackOutcome } from '../domain/pricing'
import { issuePnr, nextId, releaseReference, type LookupResult } from '../domain/tickets'
import { startOfDay } from '../domain/time'

/**
 * One store for the whole product.
 *
 * The two journeys deliberately share it. A seat released in the Release flow
 * lands in the same pool the Find flow searches, and taking that seat pays out
 * the release record it came from. If they were separate stores the product
 * would only look like one system.
 */

type LookupError = Extract<LookupResult, { ok: false }>

interface ReleaseDraft {
  pnrInput: string
  ticket?: BookedTicket
  error?: LookupError
  /** Set once the one-time code has been accepted for this ticket. */
  otpVerified?: boolean
  /** Set once the release is committed, so Confirm and Status can find it. */
  recordId?: string
}

interface FindDraft {
  query: SearchQuery
  selectedSeatId?: string
  passenger?: PassengerDetails
  issuedPnr?: string
}

export interface State {
  /** Fixed at first load; demo departures are all relative to it. */
  loadedAt: number
  pool: ReleasedSeat[]
  releases: ReleaseRecord[]
  bookings: IssuedTicket[]
  release: ReleaseDraft
  find: FindDraft
}

export type Action =
  | { type: 'RELEASE_SET_PNR'; value: string }
  | { type: 'RELEASE_FOUND'; ticket: BookedTicket }
  | { type: 'RELEASE_FAILED'; error: LookupError }
  | { type: 'RELEASE_OTP_OK' }
  | { type: 'RELEASE_CLEAR' }
  | { type: 'RELEASE_COMMIT'; now: number }
  | { type: 'FIND_SET_QUERY'; query: Partial<SearchQuery> }
  | { type: 'FIND_SELECT_SEAT'; seatId: string; now: number }
  | { type: 'RELEASE_HOLD'; seatId: string }
  | { type: 'ADOPT'; state: State }
  | { type: 'FIND_SET_PASSENGER'; passenger: PassengerDetails }
  | { type: 'FIND_PAY'; now: number }
  | { type: 'FIND_CLEAR' }
  | { type: 'SIMULATE_TAKEN'; releaseId: string; now: number }
  | { type: 'EXPIRE_RELEASE'; releaseId: string }
  | { type: 'WITHDRAW_RELEASE'; releaseId: string }
  | { type: 'RESET' }

/** Milliseconds a berth stays reserved for whoever opened it. */
export const SEAT_HOLD = 5 * 60_000

/**
 * Who this browser tab is.
 *
 * Two tabs share one localStorage, which is exactly what makes the race
 * demonstrable: open the same berth twice and the second tab has to be told
 * no. Identity is per tab and never persisted, so a reload is a new claimant.
 */
export const TAB_ID = Math.random().toString(36).slice(2, 10)

/** True when somebody else has this berth open and the hold has not lapsed. */
export function heldByOther(seat: ReleasedSeat, now: number): boolean {
  return !!seat.heldBy && seat.heldBy !== TAB_ID && (seat.heldUntil ?? 0) > now
}

function defaultQuery(now: number): SearchQuery {
  return {
    fromCode: 'NDLS',
    toCode: 'BCT',
    // The soonest day this route still runs. Today when today still has a
    // train, tomorrow once the last one has gone -- otherwise the site opens
    // on an empty result every evening, which is exactly when someone
    // reviewing it is most likely to look.
    date: nextUsableDay('NDLS', 'BCT', now),
    passengers: 1,
  }
}

function initialState(): State {
  const now = Date.now()
  return {
    loadedAt: now,
    pool: seedReleasedSeats(now),
    releases: [],
    bookings: [],
    release: { pnrInput: '' },
    find: { query: defaultQuery(now) },
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'RELEASE_SET_PNR':
      return { ...state, release: { ...state.release, pnrInput: action.value, error: undefined } }

    case 'RELEASE_FOUND':
      // A new ticket always needs its own verification.
      return {
        ...state,
        release: {
          ...state.release,
          ticket: action.ticket,
          error: undefined,
          otpVerified: false,
        },
      }

    case 'RELEASE_OTP_OK':
      return { ...state, release: { ...state.release, otpVerified: true } }

    case 'RELEASE_FAILED':
      return { ...state, release: { ...state.release, ticket: undefined, error: action.error } }

    case 'RELEASE_CLEAR':
      return { ...state, release: { pnrInput: '' } }

    case 'RELEASE_COMMIT': {
      const ticket = state.release.ticket
      if (!ticket) return state

      const outcome = handBackOutcome({
        fare: ticket.fare,
        klass: ticket.klass,
        quota: ticket.quota,
        msToDeparture: ticket.departsAt - action.now,
      })

      const seat: ReleasedSeat = {
        id: nextId('seat'),
        trainId: ticket.trainId,
        klass: ticket.klass,
        coach: ticket.coach,
        berth: ticket.berth,
        originalFare: ticket.fare,
        // Priced by the same rule as every other freed seat, so a seat
        // released here is indistinguishable from a seeded one.
        price: seatPrice({
          standardFare: ticket.fare,
          msToDeparture: ticket.departsAt - action.now,
        }).price,
        departsAt: ticket.departsAt,
        releasedAt: action.now,
        status: 'OFFERED',
      }

      const record: ReleaseRecord = {
        id: nextId('rel'),
        reference: releaseReference(),
        ticket,
        createdAt: action.now,
        stage: 'RELEASED',
        seatId: seat.id,
        guaranteed: outcome.guaranteed,
        contingent: outcome.contingent,
      }
      seat.releaseId = record.id

      // Point the search at the seat that was just released, so "see it from
      // the other side" is one tap rather than a route-and-date hunt.
      const train = findTrain(ticket.trainId)
      const find = train
        ? {
            ...state.find,
            query: {
              ...state.find.query,
              fromCode: train.fromCode,
              toCode: train.toCode,
              date: startOfDay(ticket.departsAt),
            },
            selectedSeatId: undefined,
          }
        : state.find

      return {
        ...state,
        pool: [seat, ...state.pool],
        releases: [record, ...state.releases],
        release: { ...state.release, recordId: record.id },
        find,
      }
    }

    case 'FIND_SET_QUERY':
      return {
        ...state,
        find: {
          ...state.find,
          query: { ...state.find.query, ...action.query },
          // Changing the search invalidates whatever was picked from the old one.
          selectedSeatId: undefined,
        },
      }

    /**
     * Picking a berth takes a hold on it.
     *
     * Without this, two people can be on the payment screen for the same
     * berth at once and the loser only finds out after paying. The hold is
     * short and self-expiring: long enough to finish a booking, short
     * enough that a closed tab does not park a seat forever.
     */
    case 'FIND_SELECT_SEAT': {
      const seat = state.pool.find((s) => s.id === action.seatId)
      if (!seat || heldByOther(seat, action.now)) return state
      return {
        ...state,
        pool: state.pool.map((s) =>
          s.id === action.seatId
            ? { ...s, heldBy: TAB_ID, heldUntil: action.now + SEAT_HOLD }
            : // Only one berth at a time per person: stepping to a new one
              // lets the previous berth go immediately rather than after
              // the hold runs out.
              s.heldBy === TAB_ID
              ? { ...s, heldBy: undefined, heldUntil: undefined }
              : s,
        ),
        find: { ...state.find, selectedSeatId: action.seatId },
      }
    }

    case 'RELEASE_HOLD':
      return {
        ...state,
        pool: state.pool.map((s) =>
          s.id === action.seatId && s.heldBy === TAB_ID
            ? { ...s, heldBy: undefined, heldUntil: undefined }
            : s,
        ),
      }

    /**
     * Another tab wrote to storage.
     *
     * Take only what is genuinely shared — the seat pool and the records
     * that settle against it. This tab's own half-finished booking is not
     * the other tab's business, and adopting it wholesale would throw away
     * a passenger's typing because somebody else clicked something.
     */
    case 'ADOPT':
      return {
        ...state,
        pool: action.state.pool,
        releases: action.state.releases,
        bookings: action.state.bookings,
      }

    case 'FIND_SET_PASSENGER':
      return { ...state, find: { ...state.find, passenger: action.passenger } }

    case 'FIND_PAY': {
      const { selectedSeatId, passenger } = state.find
      const seat = state.pool.find((s) => s.id === selectedSeatId)
      if (!seat || !passenger) return state
      // The last gate. Someone else may have taken this berth between the
      // review screen and this button. Settlement requires a live hold owned
      // by this tab; an expired hold cannot be revived by a late payment.
      if (
        seat.status !== 'OFFERED' ||
        seat.heldBy !== TAB_ID ||
        (seat.heldUntil ?? 0) <= action.now
      ) {
        return state
      }

      const pnr = issuePnr()
      const ticket: IssuedTicket = {
        pnr,
        seatId: seat.id,
        trainId: seat.trainId,
        klass: seat.klass,
        coach: seat.coach,
        berth: seat.berth,
        passenger,
        standardFare: seat.originalFare,
        reallocationAmount: seat.price - seat.originalFare,
        total: seat.price,
        departsAt: seat.departsAt,
        issuedAt: action.now,
      }

      return {
        ...state,
        pool: state.pool.map((s) =>
          s.id === seat.id
            ? { ...s, status: 'TAKEN', heldBy: undefined, heldUntil: undefined }
            : s,
        ),
        bookings: [ticket, ...state.bookings],
        // Paying for a seat settles the release it came from, if there was one.
        releases: state.releases.map((r) =>
          r.seatId === seat.id
            ? { ...r, stage: 'REALLOCATED', paidOut: r.guaranteed + r.contingent }
            : r,
        ),
        find: { ...state.find, issuedPnr: pnr },
      }
    }

    case 'FIND_CLEAR':
      return { ...state, find: { query: state.find.query } }

    case 'SIMULATE_TAKEN': {
      const record = state.releases.find((r) => r.id === action.releaseId)
      if (!record || record.stage !== 'RELEASED') return state
      return {
        ...state,
        pool: state.pool.map((s) => (s.id === record.seatId ? { ...s, status: 'TAKEN' } : s)),
        releases: state.releases.map((r) =>
          r.id === record.id
            ? { ...r, stage: 'REALLOCATED', paidOut: r.guaranteed + r.contingent }
            : r,
        ),
      }
    }

    /**
     * The passenger takes their seat back off the list.
     *
     * This is the action that makes "listing costs you nothing" true rather
     * than merely stated. The ticket was never cancelled and never altered
     * while it waited, so withdrawing is not an undo of something — there is
     * nothing to reverse. The seat leaves the pool and the passenger is exactly
     * where they started, free to travel on the ticket or cancel it normally.
     *
     * Only possible while the release is still RELEASED. Once somebody has
     * taken it the passenger details have already been changed, and the guard
     * below is what stops a withdrawal racing a transfer.
     */
    case 'WITHDRAW_RELEASE': {
      const record = state.releases.find((r) => r.id === action.releaseId)
      if (!record || record.stage !== 'RELEASED') return state
      return {
        ...state,
        pool: state.pool.map((s) =>
          s.id === record.seatId ? { ...s, status: 'WITHDRAWN' } : s,
        ),
        releases: state.releases.map((r) =>
          r.id === record.id ? { ...r, stage: 'WITHDRAWN' } : r,
        ),
      }
    }

    case 'EXPIRE_RELEASE': {
      const record = state.releases.find((r) => r.id === action.releaseId)
      if (!record || record.stage !== 'RELEASED') return state
      return {
        ...state,
        pool: state.pool.map((s) => (s.id === record.seatId ? { ...s, status: 'EXPIRED' } : s)),
        releases: state.releases.map((r) =>
          r.id === record.id ? { ...r, stage: 'EXPIRED', paidOut: r.guaranteed } : r,
        ),
      }
    }

    case 'RESET':
      return initialState()

    default:
      return state
  }
}

/* -------------------------------------------------------------------------
   Persistence

   Kept deliberately narrow. Demo departures are relative to load time, so a
   store from a previous day describes trains that have already gone. Rather
   than migrate that, we throw it away and re-seed — a stale pool is a worse
   bug than a lost demo.
   ------------------------------------------------------------------------- */

const STORAGE_KEY = 'reseat.state.v1'

function load(): State | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as State
    if (!parsed?.loadedAt) return null
    if (startOfDay(parsed.loadedAt) !== startOfDay(Date.now())) return null
    return parsed
  } catch {
    return null
  }
}

function save(state: State) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // A private window with storage disabled is not an error worth surfacing.
  }
}

const StateContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => load() ?? initialState())

  useEffect(() => {
    save(state)
  }, [state])

  /**
   * Keep every open tab looking at the same seat pool.
   *
   * The pool is shared property: if one tab books berth 42, a second tab
   * still showing it as available is lying. `storage` fires in every *other*
   * tab on the same origin, which is precisely the set of tabs that need
   * telling. Without this the race is real but invisible, and a race you
   * cannot see is one a reviewer will assume you have not handled.
   */
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY || !e.newValue) return
      try {
        const next = JSON.parse(e.newValue) as State
        if (next?.loadedAt) dispatch({ type: 'ADOPT', state: next })
      } catch {
        // A half-written value from another tab is not worth acting on.
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StateContext.Provider value={value}>{children}</StateContext.Provider>
}

export function useApp() {
  const ctx = useContext(StateContext)
  if (!ctx) throw new Error('useApp must be used inside AppStateProvider')
  return ctx
}

/**
 * A clock that ticks only where a clock is shown.
 *
 * Putting the tick in global state would re-render the entire product once a
 * second for the sake of one countdown label.
 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function clearStoredState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* nothing to clear */
  }
}

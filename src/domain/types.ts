/** Shared vocabulary. If a concept is named here, it is named here only. */

export type CoachClass = '1A' | '2A' | '3A' | 'CC' | 'SL' | '2S'

export type Quota = 'GENERAL' | 'TATKAL'

export type Gender = 'F' | 'M' | 'X'

export interface Station {
  code: string
  name: string
  city: string
}

/** How a class looks in the normal booking system on a given day. */
export type Availability =
  | { kind: 'AVAILABLE'; seats: number }
  | { kind: 'RAC'; position: number }
  | { kind: 'WAITLIST'; position: number }
  | { kind: 'SOLDOUT' }

export interface ClassOffer {
  klass: CoachClass
  /** Illustrative fare for this prototype, not a published tariff. */
  fare: number
  availability: Availability
}

export interface Train {
  id: string
  number: string
  name: string
  fromCode: string
  toCode: string
  /** Minutes past midnight on the day of departure. */
  departMinute: number
  /** Journey length in minutes; arrival may land on a later day. */
  durationMinute: number
  classes: ClassOffer[]
}

/** A seat that a passenger has handed back and that nobody owns right now. */
export interface ReleasedSeat {
  id: string
  trainId: string
  klass: CoachClass
  coach: string
  berth: number
  /** Fare the original passenger paid. */
  originalFare: number
  /** Platform-set price for whoever takes it. Always capped. See pricing.ts. */
  price: number
  departsAt: number
  releasedAt: number
  status: 'OFFERED' | 'TAKEN' | 'EXPIRED' | 'WITHDRAWN'
  /** Present when this seat came from a release made in this session. */
  releaseId?: string
  /**
   * A soft lock, taken when somebody opens this berth to book it.
   *
   * One berth cannot go to two people, and the gap between "I picked it" and
   * "I paid" is where that goes wrong. The hold closes that gap. It expires on
   * its own so an abandoned tab cannot strand a seat nobody can reach.
   */
  heldBy?: string
  heldUntil?: number
}

/** What a PNR lookup returns. */
export interface BookedTicket {
  pnr: string
  trainId: string
  klass: CoachClass
  quota: Quota
  coach: string
  berth: number
  fare: number
  passengerName: string
  passengerAge: number
  gender: Gender
  departsAt: number
  bookingStatus: 'CONFIRMED' | 'RAC' | 'WAITLIST'
}

export type ReleaseStage =
  | 'SUBMITTED'
  | 'VERIFIED'
  | 'RELEASED'
  /** Taken off the list by the passenger, before anyone took it. */
  | 'WITHDRAWN'
  | 'REALLOCATED'
  | 'EXPIRED'

export interface ReleaseRecord {
  id: string
  /** Short human-quotable code, e.g. RS-7K2M9. */
  reference: string
  ticket: BookedTicket
  createdAt: number
  stage: ReleaseStage
  seatId: string
  /** Guaranteed floor: what cancelling would have paid. */
  guaranteed: number
  /** Additional amount, paid only if the seat is taken. */
  contingent: number
  /** Set once the seat is actually taken. */
  paidOut?: number
}

export interface PassengerDetails {
  name: string
  age: number
  gender: Gender
  idLast4: string
  contact: string
}

/** A ticket this platform issued, in the name of whoever took the seat. */
export interface IssuedTicket {
  pnr: string
  seatId: string
  trainId: string
  klass: CoachClass
  coach: string
  berth: number
  passenger: PassengerDetails
  standardFare: number
  reallocationAmount: number
  total: number
  departsAt: number
  issuedAt: number
}

export interface SearchQuery {
  fromCode: string
  toCode: string
  /** Midnight of the travel date, epoch ms. */
  date: number
  passengers: number
}

/** One row on the results screen: a train, on a date, with its options. */
export interface SearchResult {
  train: Train
  departsAt: number
  arrivesAt: number
  classes: ClassOffer[]
  released: ReleasedSeat[]
}

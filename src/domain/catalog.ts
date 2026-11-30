import type {
  ReleasedSeat,
  SearchQuery,
  SearchResult,
  Station,
  Train,
} from './types'
import { CHART_PREPARATION, DAY, MINUTE, startOfDay } from './time'
import { seatPrice } from './pricing'

/**
 * The demo timetable.
 *
 * Train numbers and names are public timetable facts. Every fare, seat count
 * and waitlist position below is invented for this prototype and is labelled as
 * an example value wherever it appears in the interface.
 */

export const STATIONS: Station[] = [
  { code: 'NDLS', name: 'New Delhi', city: 'Delhi' },
  { code: 'BCT', name: 'Mumbai Central', city: 'Mumbai' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata' },
  { code: 'SBC', name: 'KSR Bengaluru', city: 'Bengaluru' },
  { code: 'MAS', name: 'Chennai Central', city: 'Chennai' },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune' },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur' },
]

export function station(code: string): Station {
  return STATIONS.find((s) => s.code === code) ?? { code, name: code, city: code }
}

const at = (h: number, m: number) => h * 60 + m

export const TRAINS: Train[] = [
  {
    id: 't12951',
    number: '12951',
    name: 'Mumbai Central Rajdhani',
    fromCode: 'NDLS',
    toCode: 'BCT',
    departMinute: at(16, 25),
    durationMinute: 970,
    classes: [
      { klass: '3A', fare: 2465, availability: { kind: 'WAITLIST', position: 14 } },
      { klass: '2A', fare: 3530, availability: { kind: 'AVAILABLE', seats: 6 } },
      { klass: '1A', fare: 5900, availability: { kind: 'AVAILABLE', seats: 2 } },
    ],
  },
  {
    id: 't12953',
    number: '12953',
    name: 'August Kranti Rajdhani',
    fromCode: 'NDLS',
    toCode: 'BCT',
    departMinute: at(17, 15),
    durationMinute: 990,
    classes: [
      { klass: '3A', fare: 2380, availability: { kind: 'WAITLIST', position: 47 } },
      { klass: '2A', fare: 3410, availability: { kind: 'RAC', position: 9 } },
    ],
  },
  {
    id: 't12925',
    number: '12925',
    name: 'Paschim Express',
    fromCode: 'NDLS',
    toCode: 'BCT',
    departMinute: at(11, 25),
    durationMinute: 1385,
    classes: [
      { klass: 'SL', fare: 735, availability: { kind: 'WAITLIST', position: 112 } },
      { klass: '3A', fare: 1960, availability: { kind: 'WAITLIST', position: 38 } },
      { klass: '2A', fare: 2830, availability: { kind: 'AVAILABLE', seats: 3 } },
    ],
  },
  {
    id: 't12302',
    number: '12302',
    name: 'Howrah Rajdhani',
    fromCode: 'NDLS',
    toCode: 'HWH',
    departMinute: at(16, 50),
    durationMinute: 1005,
    classes: [
      { klass: '3A', fare: 2290, availability: { kind: 'AVAILABLE', seats: 11 } },
      { klass: '2A', fare: 3270, availability: { kind: 'AVAILABLE', seats: 4 } },
      { klass: '1A', fare: 5480, availability: { kind: 'SOLDOUT' } },
    ],
  },
  {
    id: 't12274',
    number: '12274',
    name: 'Howrah Duronto',
    fromCode: 'NDLS',
    toCode: 'HWH',
    departMinute: at(12, 50),
    durationMinute: 1020,
    classes: [
      { klass: '3A', fare: 2215, availability: { kind: 'WAITLIST', position: 22 } },
      { klass: '2A', fare: 3180, availability: { kind: 'AVAILABLE', seats: 8 } },
    ],
  },
  {
    id: 't12658',
    number: '12658',
    name: 'Bengaluru Mail',
    fromCode: 'SBC',
    toCode: 'MAS',
    departMinute: at(22, 40),
    durationMinute: 350,
    classes: [
      { klass: 'SL', fare: 285, availability: { kind: 'AVAILABLE', seats: 42 } },
      { klass: '3A', fare: 745, availability: { kind: 'AVAILABLE', seats: 15 } },
      { klass: '2A', fare: 1060, availability: { kind: 'AVAILABLE', seats: 6 } },
    ],
  },
  {
    id: 't12608',
    number: '12608',
    name: 'Lalbagh Express',
    fromCode: 'SBC',
    toCode: 'MAS',
    departMinute: at(6, 30),
    durationMinute: 355,
    classes: [
      { klass: 'CC', fare: 680, availability: { kind: 'AVAILABLE', seats: 28 } },
      { klass: '2S', fare: 190, availability: { kind: 'AVAILABLE', seats: 90 } },
    ],
  },
  {
    id: 't12958',
    number: '12958',
    name: 'Swarna Jayanti Rajdhani',
    fromCode: 'NDLS',
    toCode: 'JP',
    departMinute: at(19, 55),
    durationMinute: 275,
    classes: [
      { klass: '3A', fare: 1340, availability: { kind: 'AVAILABLE', seats: 5 } },
      { klass: '2A', fare: 1905, availability: { kind: 'AVAILABLE', seats: 2 } },
    ],
  },
  {
    id: 't12986',
    number: '12986',
    name: 'Jaipur Double Decker',
    fromCode: 'NDLS',
    toCode: 'JP',
    departMinute: at(6, 5),
    durationMinute: 270,
    classes: [{ klass: 'CC', fare: 815, availability: { kind: 'WAITLIST', position: 9 } }],
  },
  {
    id: 't12493',
    number: '12493',
    name: 'Darshan Express',
    fromCode: 'PUNE',
    toCode: 'NDLS',
    departMinute: at(9, 30),
    durationMinute: 1520,
    classes: [
      { klass: 'SL', fare: 690, availability: { kind: 'WAITLIST', position: 65 } },
      { klass: '3A', fare: 1830, availability: { kind: 'WAITLIST', position: 12 } },
    ],
  },
]

export function findTrain(id: string): Train | undefined {
  return TRAINS.find((t) => t.id === id)
}

/** Routes we actually have demo data for, offered when a search finds nothing. */
export function demoRoutes(): Array<{ fromCode: string; toCode: string }> {
  const seen = new Set<string>()
  const out: Array<{ fromCode: string; toCode: string }> = []
  for (const t of TRAINS) {
    const key = `${t.fromCode}-${t.toCode}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ fromCode: t.fromCode, toCode: t.toCode })
  }
  return out
}

export function departureOn(train: Train, date: number): number {
  return startOfDay(date) + train.departMinute * MINUTE
}

/**
 * Trains on a route and date, each with whatever freed seats are attached.
 *
 * Freed seats are matched on train and calendar day so a seat handed back
 * in the Release flow shows up here immediately — the two journeys are two
 * views of one pool, not two demos that happen to look alike.
 */
/**
 * The first day this route still has a train worth showing.
 *
 * Every departure in the fixture is a clock time, so a route's last train of
 * the day goes at some point and the search for today correctly returns
 * nothing. Correct, and useless: someone opening the site in the evening met
 * an empty result on the route the empty state itself recommends. The search
 * now opens on a day that has something on it.
 *
 * Looks a week ahead and then gives up, so a route with no trains at all
 * still reports honestly rather than looping.
 */
export function nextUsableDay(
  fromCode: string,
  toCode: string,
  now: number,
): number {
  const onRoute = TRAINS.filter((t) => t.fromCode === fromCode && t.toCode === toCode)
  if (!onRoute.length) return startOfDay(now)
  for (let i = 0; i < 7; i++) {
    const day = startOfDay(now) + i * DAY
    const usable = onRoute.some(
      (t) => departureOn(t, day) - now > CHART_PREPARATION,
    )
    if (usable) return day
  }
  return startOfDay(now)
}

export function searchTrains(
  query: SearchQuery,
  pool: ReleasedSeat[],
  now: number,
): SearchResult[] {
  const day = startOfDay(query.date)
  return TRAINS.filter((t) => t.fromCode === query.fromCode && t.toCode === query.toCode)
    .map((train) => {
      const departsAt = departureOn(train, day)
      const released = pool.filter(
        (s) =>
          s.trainId === train.id &&
          s.status === 'OFFERED' &&
          s.departsAt - now > CHART_PREPARATION &&
          startOfDay(s.departsAt) === day,
      )
      return {
        train,
        departsAt,
        arrivesAt: departsAt + train.durationMinute * MINUTE,
        classes: train.classes,
        released,
      }
    })
    // Past departures are dropped, but the caller is told the difference
    // between "this route has no trains" and "today's have already gone".
    .filter((r) => r.departsAt > now)
    .sort((a, b) => {
      // Released inventory is the reason someone is on this screen. It leads.
      if (a.released.length !== b.released.length) return b.released.length - a.released.length
      return a.departsAt - b.departsAt
    })
}

let seatCounter = 0
function seatId(): string {
  seatCounter += 1
  return `seat-${seatCounter}-${Math.floor(Math.random() * 1e6).toString(36)}`
}

/**
 * Berths released by other passengers before this session started.
 *
 * Seeded so that someone who lands on "Find a seat" first sees a working
 * product rather than an empty pool, while anything released during the session
 * joins the same list.
 */
export function seedReleasedSeats(now: number): ReleasedSeat[] {
  const tomorrow = startOfDay(now) + DAY

  const make = (
    trainId: string,
    klass: ReleasedSeat['klass'],
    coach: string,
    berth: number,
    originalFare: number,
    departsAt: number,
    releasedMinutesAgo: number,
  ): ReleasedSeat => ({
    id: seatId(),
    trainId,
    klass,
    coach,
    berth,
    originalFare,
    price: seatPrice({ standardFare: originalFare, msToDeparture: departsAt - now })
      .price,
    departsAt,
    releasedAt: now - releasedMinutesAgo * MINUTE,
    status: 'OFFERED',
  })

  const seeds: ReleasedSeat[] = []
  const t12951 = findTrain('t12951')!
  const t12953 = findTrain('t12953')!
  const t12925 = findTrain('t12925')!
  const t12302 = findTrain('t12302')!
  const t12658 = findTrain('t12658')!

  // Always place a few on tomorrow, which every departure time can satisfy.
  seeds.push(make('t12951', '3A', 'B2', 31, 2465, departureOn(t12951, tomorrow), 18))
  seeds.push(make('t12951', '2A', 'A1', 8, 3530, departureOn(t12951, tomorrow), 52))
  seeds.push(make('t12953', '3A', 'B4', 62, 2380, departureOn(t12953, tomorrow), 7))
  seeds.push(make('t12925', 'SL', 'S9', 27, 735, departureOn(t12925, tomorrow), 34))
  seeds.push(make('t12302', '3A', 'B1', 14, 2290, departureOn(t12302, tomorrow), 96))
  seeds.push(make('t12658', '3A', 'B3', 44, 745, departureOn(t12658, tomorrow), 12))

  // And on today, for any train that has not left yet.
  for (const t of [t12951, t12953, t12925, t12302, t12658]) {
    const dep = departureOn(t, now)
    if (dep - now > 45 * MINUTE) {
      const cls = t.classes[0]
      seeds.push(make(t.id, cls.klass, 'B5', 9 + t.number.length, cls.fare, dep, 5))
    }
  }

  return seeds
}

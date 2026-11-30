import { describe, expect, it } from 'vitest'
import { nextUsableDay, searchTrains, seedReleasedSeats, TRAINS, departureOn } from './catalog'
import { CHART_PREPARATION, DAY, HOUR, startOfDay } from './time'

/**
 * The demo has to work at any hour.
 *
 * Every departure in the fixture is a clock time, and the Delhi–Mumbai trains
 * all leave before 17:15. Search defaulted to today and dropped departed trains,
 * so from about 5pm the site answered "no demo trains on this route" — on the
 * route its own empty state recommends. Nothing caught it because nothing here
 * was tested at a time of day.
 *
 * These run the clock through a whole day on purpose.
 */

/** 08:00, 12:00, 18:00, 22:00 and one minute to midnight, on a fixed date. */
const HOURS = [8, 12, 18, 22, 23.983]
const BASE = startOfDay(new Date('2026-09-08T00:00:00+05:30').getTime())

describe('the demo survives the clock', () => {
  for (const h of HOURS) {
    const now = BASE + Math.round(h * HOUR)
    const label = `${String(Math.floor(h)).padStart(2, '0')}:${String(
      Math.round((h % 1) * 60),
    ).padStart(2, '0')}`

    it(`at ${label} the default search day has a departure`, () => {
      const day = nextUsableDay('NDLS', 'BCT', now)
      const onRoute = TRAINS.filter((t) => t.fromCode === 'NDLS' && t.toCode === 'BCT')
      const usable = onRoute.filter((t) => departureOn(t, day) - now > CHART_PREPARATION)
      expect(usable.length).toBeGreaterThan(0)
    })

    it(`at ${label} the default search returns trains`, () => {
      const day = nextUsableDay('NDLS', 'BCT', now)
      const results = searchTrains(
        { fromCode: 'NDLS', toCode: 'BCT', date: day, passengers: 1 },
        seedReleasedSeats(now),
        now,
      )
      expect(results.length).toBeGreaterThan(0)
    })

    it(`at ${label} at least one freed berth is findable`, () => {
      const pool = seedReleasedSeats(now)
      // Look across the week the seeder covers, not just the default day: the
      // claim is that the demo always has something to show, somewhere.
      let found = 0
      for (let i = 0; i < 3; i++) {
        const day = startOfDay(now) + i * DAY
        for (const route of [
          ['NDLS', 'BCT'],
          ['NDLS', 'HWH'],
          ['NDLS', 'JP'],
        ] as const) {
          const res = searchTrains(
            { fromCode: route[0], toCode: route[1], date: day, passengers: 1 },
            pool,
            now,
          )
          found += res.reduce((n, r) => n + r.released.length, 0)
        }
      }
      expect(found).toBeGreaterThan(0)
    })
  }

  it('a route with no trains reports honestly rather than looping', () => {
    const now = BASE + 10 * HOUR
    // Not a route the fixture carries.
    const day = nextUsableDay('BCT', 'JP', now)
    expect(Number.isFinite(day)).toBe(true)
    const res = searchTrains(
      { fromCode: 'BCT', toCode: 'JP', date: day, passengers: 1 },
      seedReleasedSeats(now),
      now,
    )
    expect(res.length).toBe(0)
  })

  it('never opens on a day whose trains have all gone', () => {
    // 23:59 — every train today has departed.
    const now = BASE + Math.round(23.983 * HOUR)
    const day = nextUsableDay('NDLS', 'BCT', now)
    expect(day).toBeGreaterThan(startOfDay(now))
  })
})

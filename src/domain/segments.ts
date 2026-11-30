/**
 * A berth is not simply free or taken.
 *
 * It is free *between two stops*. The same berth can carry one passenger from
 * Delhi to Kota and another from Kota to Mumbai, and a model that cannot say
 * that will either refuse a booking it should accept or accept two that
 * collide. A review found no interval model at all here: availability was a
 * boolean for the whole run, which happened to be harmless only because every
 * train in the fixture was point-to-point.
 *
 * Intervals are half-open — `[origin, destination)`. The passenger getting off
 * at Kota and the one getting on at Kota do not overlap, and half-open is what
 * makes that fall out of the arithmetic instead of needing a special case.
 */

export interface Stop {
  code: string
  name: string
  /** Position along the run. Strictly increasing. */
  index: number
  /** Minutes after the train's origin departure. */
  minuteFromOrigin: number
}

export interface Segment {
  /** Index of the stop the passenger boards at. */
  from: number
  /** Index of the stop they alight at. Always greater than `from`. */
  to: number
}

export function segment(from: number, to: number): Segment {
  if (to <= from) {
    throw new Error(`A journey must move forward: got ${from} -> ${to}`)
  }
  return { from, to }
}

/**
 * Do these two journeys need the berth at the same time?
 *
 * Half-open, so `[0,2)` and `[2,4)` are neighbours rather than rivals. This one
 * line is the whole capacity rule; everything below is bookkeeping around it.
 */
export function overlaps(a: Segment, b: Segment): boolean {
  return a.from < b.to && b.from < a.to
}

/** Every journey already allocated to one berth. */
export interface BerthAllocation {
  berth: number
  segment: Segment
  /** Who holds it — a PNR in the fixture, an allocation id in a real system. */
  holder: string
}

/**
 * Can this berth carry this journey, given what it already carries?
 *
 * Returns the conflicting allocation rather than a bare `false`, because the
 * screen has to be able to say *why* — "held from Kota to Mumbai" is an answer,
 * "unavailable" is not.
 */
export function conflictOn(
  allocations: BerthAllocation[],
  berth: number,
  want: Segment,
): BerthAllocation | null {
  for (const a of allocations) {
    if (a.berth !== berth) continue
    if (overlaps(a.segment, want)) return a
  }
  return null
}

export function isFreeFor(
  allocations: BerthAllocation[],
  berth: number,
  want: Segment,
): boolean {
  return conflictOn(allocations, berth, want) === null
}

/**
 * Berths that can carry this journey, in order.
 *
 * Deliberately returns every candidate rather than picking one. Choosing is the
 * allocation queue's job and it has rules of its own; this function only knows
 * about space and time.
 */
export function freeBerths(
  allocations: BerthAllocation[],
  berths: number[],
  want: Segment,
): number[] {
  return berths.filter((b) => isFreeFor(allocations, b, want))
}

/**
 * What a released berth is actually free for.
 *
 * Surrendering a Delhi→Kota leg does not make the berth free Delhi→Mumbai. The
 * gap it opens is exactly the gap the original passenger was occupying, and
 * quoting anything wider would offer capacity that does not exist.
 */
export function releasedWindow(surrendered: Segment): Segment {
  return { ...surrendered }
}

/**
 * A journey fits inside a released window only if it is wholly contained.
 *
 * `A→D` does not fit a window of `B→D`, even though the window is free at `B`.
 */
export function fitsWindow(want: Segment, window: Segment): boolean {
  return want.from >= window.from && want.to <= window.to
}

/** Human-readable, for the reason line on screen. */
export function describe(stops: Stop[], s: Segment): string {
  const a = stops.find((x) => x.index === s.from)
  const b = stops.find((x) => x.index === s.to)
  return `${a?.code ?? s.from} → ${b?.code ?? s.to}`
}

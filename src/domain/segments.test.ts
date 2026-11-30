import { describe, expect, it } from 'vitest'
import {
  conflictOn,
  describe as describeSegment,
  fitsWindow,
  freeBerths,
  isFreeFor,
  overlaps,
  releasedWindow,
  segment,
  type BerthAllocation,
  type Stop,
} from './segments'

/**
 * One fictional multi-stop run, so the interval model is visible rather than
 * accidentally correct. A, B, C, D are stops 0..3.
 */
const STOPS: Stop[] = [
  { code: 'NDLS', name: 'New Delhi', index: 0, minuteFromOrigin: 0 },
  { code: 'KOTA', name: 'Kota', index: 1, minuteFromOrigin: 300 },
  { code: 'RTM', name: 'Ratlam', index: 2, minuteFromOrigin: 480 },
  { code: 'BCT', name: 'Mumbai Central', index: 3, minuteFromOrigin: 900 },
]

const A_TO_B = segment(0, 1)
const B_TO_D = segment(1, 3)
const A_TO_C = segment(0, 2)
const A_TO_D = segment(0, 3)

describe('segments', () => {
  it('refuses a journey that does not move forward', () => {
    expect(() => segment(2, 2)).toThrow(/move forward/i)
    expect(() => segment(3, 1)).toThrow(/move forward/i)
  })

  it('A→B and B→D do not overlap — the same berth carries both', () => {
    expect(overlaps(A_TO_B, B_TO_D)).toBe(false)
    expect(overlaps(B_TO_D, A_TO_B)).toBe(false)
  })

  it('A→C and B→D do overlap — they both need the berth at Kota→Ratlam', () => {
    expect(overlaps(A_TO_C, B_TO_D)).toBe(true)
    expect(overlaps(B_TO_D, A_TO_C)).toBe(true)
  })

  it('a journey always overlaps itself', () => {
    expect(overlaps(A_TO_D, A_TO_D)).toBe(true)
  })
})

describe('berth capacity', () => {
  const held: BerthAllocation[] = [{ berth: 42, segment: A_TO_B, holder: 'PNR-1' }]

  it('scenario 3: adjacent intervals succeed on one berth', () => {
    expect(isFreeFor(held, 42, B_TO_D)).toBe(true)
  })

  it('scenario 3: overlapping intervals fail on one berth', () => {
    expect(isFreeFor(held, 42, A_TO_C)).toBe(false)
  })

  it('names the conflict rather than just refusing', () => {
    const c = conflictOn(held, 42, A_TO_C)
    expect(c).not.toBeNull()
    expect(c?.holder).toBe('PNR-1')
    // The screen can now say which leg is in the way.
    expect(describeSegment(STOPS, c!.segment)).toBe('NDLS → KOTA')
  })

  it('a different berth is unaffected by this one being held', () => {
    expect(isFreeFor(held, 43, A_TO_C)).toBe(true)
    expect(freeBerths(held, [42, 43, 44], A_TO_C)).toEqual([43, 44])
  })

  it('offers every candidate and picks none — choosing is the queue’s job', () => {
    expect(freeBerths(held, [42, 43, 44], B_TO_D)).toEqual([42, 43, 44])
  })
})

describe('what a surrendered berth is actually free for', () => {
  const window = releasedWindow(B_TO_D)

  it('the released window is exactly the leg that was given up', () => {
    expect(window).toEqual({ from: 1, to: 3 })
  })

  it('a journey inside the window fits', () => {
    expect(fitsWindow(segment(1, 2), window)).toBe(true)
    expect(fitsWindow(B_TO_D, window)).toBe(true)
  })

  it('availability for B→D does not establish availability for A→D', () => {
    // The single most tempting wrong answer: the berth is free at B, so offer
    // the whole run. It is not free at A.
    expect(fitsWindow(A_TO_D, window)).toBe(false)
    expect(fitsWindow(A_TO_C, window)).toBe(false)
  })
})

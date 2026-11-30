import { describe, expect, it } from 'vitest'
import { lookupPnr } from '../domain/tickets'
import { offerFor, say, spell } from './script'

const now = Date.now()

describe('offerFor', () => {
  it('Tatkal: cancelling returns nothing, giving back returns the full fare from the pilot', () => {
    const r = lookupPnr('4527891023', now)
    if (!r.ok) throw new Error(r.title)
    const o = offerFor(r.ticket, now)
    expect(o.cancelRefund).toBe(0)
    expect(o.ordinaryRefund).toBe(0)
    expect(o.pilotBenefit).toBe(1100)
    expect(o.total).toBe(r.ticket.fare)
  })

  it('never offers more than the fare paid', () => {
    for (const pnr of ['4527891023', '6812340099', '8890457711']) {
      const r = lookupPnr(pnr, now)
      if (!r.ok) continue
      const o = offerFor(r.ticket, now)
      expect(o.total).toBeLessThanOrEqual(r.ticket.fare)
      expect(o.ordinaryRefund + o.pilotBenefit).toBe(o.total)
    }
  })
})

describe('say.offer', () => {
  it('ends with the question in both languages', () => {
    const r = lookupPnr('4527891023', now)
    if (!r.ok) throw new Error(r.title)
    const o = offerFor(r.ticket, now)
    expect(say.offer('hi', o)).toMatch(/हाँ या नहीं बोलिए।$/)
    expect(say.offer('en', o)).toMatch(/or no to keep it\.$/)
    expect(say.offer('hi', o)).toContain('1100 रुपये')
  })
})

it('spell', () => expect(spell('RS-7KQ2M')).toBe('R S 7 K Q 2 M'))

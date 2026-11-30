import { describe, expect, it } from 'vitest'
import {
  applyReply,
  cancelRequest,
  isReleasable,
  isReversible,
  request,
  statusLine,
  stillHoldsTicket,
  type SurrenderRecord,
} from './surrender'

const NOW = 1_757_000_000_000

const fresh = (): SurrenderRecord => ({
  id: 'rel_1',
  reference: 'RS-7K2M9',
  pnr: '4527891023',
  state: 'ACTIVE',
})

describe('surrender state machine', () => {
  it('a request does not release the berth', () => {
    const r = request(fresh(), NOW)
    expect(r.state).toBe('SURRENDER_REQUESTED')
    // The berth is not offerable until the railway says so. Otherwise two
    // people can be told the same berth is theirs.
    expect(isReleasable(r.state)).toBe(false)
    expect(stillHoldsTicket(r.state)).toBe(true)
  })

  it('the request can be pulled while the railway has not answered', () => {
    const r = cancelRequest(request(fresh(), NOW))
    expect(r.state).toBe('ACTIVE')
    expect(r.requestedAt).toBeUndefined()
  })

  it('acknowledgement is the point of no return', () => {
    const r = applyReply(request(fresh(), NOW), {
      kind: 'ACKNOWLEDGED',
      at: NOW + 2000,
      authorityRef: 'IR-ACK-88213',
    })

    expect(r.state).toBe('SURRENDER_CONFIRMED')
    expect(r.authorityRef).toBe('IR-ACK-88213')
    expect(isReversible(r.state)).toBe(false)
    expect(stillHoldsTicket(r.state)).toBe(false)
    expect(isReleasable(r.state)).toBe(true)

    // And pulling it afterwards does nothing at all.
    expect(cancelRequest(r)).toBe(r)
  })

  it('a confirmed surrender is not restored by nobody taking the berth', () => {
    const confirmed = applyReply(request(fresh(), NOW), {
      kind: 'ACKNOWLEDGED',
      at: NOW,
      authorityRef: 'IR-ACK-1',
    })
    // There is deliberately no transition back. This is the honesty the brief
    // asks for: finding no recipient does not hand the ticket back.
    expect(cancelRequest(confirmed).state).toBe('SURRENDER_CONFIRMED')
    expect(statusLine(confirmed.state).detail).toMatch(/does not reverse/i)
  })

  it('a rejection returns the ticket to normal and says why', () => {
    const r = applyReply(request(fresh(), NOW), {
      kind: 'REJECTED',
      at: NOW,
      reason: 'Chart already prepared for this train.',
    })
    expect(r.state).toBe('ACTIVE')
    expect(stillHoldsTicket(r.state)).toBe(true)
    expect(r.rejectedReason).toMatch(/chart/i)
  })

  it('silence becomes reconciliation, not success and not failure', () => {
    const r = applyReply(request(fresh(), NOW), {
      kind: 'UNKNOWN',
      at: NOW,
      detail: 'No response within the acknowledgement window.',
    })
    expect(r.state).toBe('RECONCILIATION_REQUIRED')
    // Critically: the berth is not offered to anyone on an unknown reply.
    expect(isReleasable(r.state)).toBe(false)
    expect(statusLine(r.state).title).toMatch(/do not know/i)
  })

  it('reconciliation can still resolve either way when the answer arrives', () => {
    const unknown = applyReply(request(fresh(), NOW), {
      kind: 'UNKNOWN',
      at: NOW,
      detail: 'timeout',
    })
    const late = applyReply(unknown, {
      kind: 'ACKNOWLEDGED',
      at: NOW + 60_000,
      authorityRef: 'IR-ACK-LATE',
    })
    expect(late.state).toBe('SURRENDER_CONFIRMED')
    expect(late.reconcileDetail).toBeUndefined()
  })

  it('a duplicate late reply does not re-settle a settled record', () => {
    const confirmed = applyReply(request(fresh(), NOW), {
      kind: 'ACKNOWLEDGED',
      at: NOW,
      authorityRef: 'IR-ACK-1',
    })
    const again = applyReply(confirmed, {
      kind: 'REJECTED',
      at: NOW + 9000,
      reason: 'stale duplicate',
    })
    expect(again).toBe(confirmed)
    expect(again.state).toBe('SURRENDER_CONFIRMED')
  })

  it('every state has a sentence that matches what it means', () => {
    const states = [
      'ACTIVE',
      'SURRENDER_REQUESTED',
      'SURRENDER_CONFIRMED',
      'RECONCILIATION_REQUIRED',
    ] as const
    for (const s of states) {
      const line = statusLine(s)
      expect(line.title.length).toBeGreaterThan(5)
      expect(line.detail.length).toBeGreaterThan(30)
    }
    // "Request sent" must not read as "surrendered".
    expect(statusLine('SURRENDER_REQUESTED').detail).toMatch(/still valid/i)
    expect(statusLine('SURRENDER_CONFIRMED').detail).not.toMatch(/still valid/i)
  })
})

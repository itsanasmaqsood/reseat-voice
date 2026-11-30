/**
 * Giving a berth back.
 *
 * The hard part of this is not the happy path, it is the moment in the middle
 * where the app has asked the railway to release a berth and does not yet know
 * whether it worked. A prototype that treats silence as success will one day
 * tell a passenger their seat is gone when it is not, or that it is safe when
 * it is not. So there are four states, and one of them is "we do not know".
 *
 * The point of no return is the railway's acknowledgement, not the button. Up
 * to that moment the request can be pulled; after it, the berth has left the
 * passenger and no later failure to find a taker gives it back.
 */

export type SurrenderState =
  /** Normal ticket. Nothing has been asked of anyone. */
  | 'ACTIVE'
  /** Asked. The railway has not answered. The ticket is still valid. */
  | 'SURRENDER_REQUESTED'
  /** Acknowledged. The berth is gone. This does not reverse. */
  | 'SURRENDER_CONFIRMED'
  /** The railway was asked and the answer never arrived, or was unreadable. */
  | 'RECONCILIATION_REQUIRED'

export type AuthorityReply =
  | { kind: 'ACKNOWLEDGED'; at: number; authorityRef: string }
  | { kind: 'REJECTED'; at: number; reason: string }
  | { kind: 'UNKNOWN'; at: number; detail: string }

export interface SurrenderRecord {
  id: string
  reference: string
  pnr: string
  state: SurrenderState
  requestedAt?: number
  /** Set only on acknowledgement. The railway's own reference, not ours. */
  authorityRef?: string
  confirmedAt?: number
  rejectedReason?: string
  reconcileDetail?: string
}

/** Before this, the passenger can still pull the request. After, they cannot. */
export function isReversible(s: SurrenderState): boolean {
  return s === 'ACTIVE' || s === 'SURRENDER_REQUESTED'
}

/** True while the passenger still holds a valid ticket they may travel on. */
export function stillHoldsTicket(s: SurrenderState): boolean {
  return s === 'ACTIVE' || s === 'SURRENDER_REQUESTED'
}

/**
 * Whether the berth may be offered to anyone else yet.
 *
 * Only after acknowledgement. Releasing on the request would mean two people
 * could be told the same berth is theirs while the railway still believes it
 * belongs to the first.
 */
export function isReleasable(s: SurrenderState): boolean {
  return s === 'SURRENDER_CONFIRMED'
}

export function request(r: SurrenderRecord, now: number): SurrenderRecord {
  if (r.state !== 'ACTIVE') return r
  return { ...r, state: 'SURRENDER_REQUESTED', requestedAt: now }
}

/**
 * Take the railway back off the request, before it answered.
 *
 * Not an undo of a surrender — there is nothing to undo, because nothing has
 * happened to the ticket yet. That distinction is the whole reason asking can
 * honestly be described as costing nothing.
 */
export function cancelRequest(r: SurrenderRecord): SurrenderRecord {
  if (r.state !== 'SURRENDER_REQUESTED') return r
  return { ...r, state: 'ACTIVE', requestedAt: undefined }
}

/**
 * Apply whatever the railway said.
 *
 * A rejection returns the ticket to normal, which is a real outcome and not an
 * error. An unknown reply is the one that matters: it does not become success
 * and it does not become failure, it becomes a thing a human has to look at.
 */
export function applyReply(
  r: SurrenderRecord,
  reply: AuthorityReply,
): SurrenderRecord {
  if (r.state !== 'SURRENDER_REQUESTED' && r.state !== 'RECONCILIATION_REQUIRED') {
    // Already settled one way. A late duplicate reply changes nothing.
    return r
  }
  switch (reply.kind) {
    case 'ACKNOWLEDGED':
      return {
        ...r,
        state: 'SURRENDER_CONFIRMED',
        authorityRef: reply.authorityRef,
        confirmedAt: reply.at,
        reconcileDetail: undefined,
      }
    case 'REJECTED':
      return {
        ...r,
        state: 'ACTIVE',
        requestedAt: undefined,
        rejectedReason: reply.reason,
        reconcileDetail: undefined,
      }
    case 'UNKNOWN':
      return { ...r, state: 'RECONCILIATION_REQUIRED', reconcileDetail: reply.detail }
  }
}

/**
 * What a passenger sitting in each state should be told.
 *
 * Kept beside the machine rather than in a component, because the sentence and
 * the state have to change together. A review found three screens promising a
 * withdrawal the machine no longer allows; that happened because the words and
 * the logic lived in different files.
 */
export function statusLine(s: SurrenderState): { title: string; detail: string } {
  switch (s) {
    case 'ACTIVE':
      return {
        title: 'Your ticket is unchanged',
        detail: 'Nothing has been asked of the railway. You can travel on this ticket.',
      }
    case 'SURRENDER_REQUESTED':
      return {
        title: 'Request sent, not yet confirmed',
        detail:
          'The railway has not answered. Your ticket is still valid and you can still pull this request.',
      }
    case 'SURRENDER_CONFIRMED':
      return {
        title: 'Berth surrendered',
        detail:
          'The railway has acknowledged it. This does not reverse, and it does not come back if nobody takes the berth.',
      }
    case 'RECONCILIATION_REQUIRED':
      return {
        title: 'We do not know yet',
        detail:
          'The railway was asked and no clear answer came back. Do not travel on this ticket and do not assume it was released until this is resolved.',
      }
  }
}

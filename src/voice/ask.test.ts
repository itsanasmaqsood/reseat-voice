import { describe, expect, it } from 'vitest'
import { askedQuestion, isAsking, yesNo } from './parse'
import { answer, offerFor } from './script'
import { lookupPnr } from '../domain/tickets'

describe('askedQuestion', () => {
  it.each([
    ['kitna paisa milega', 'refund'],
    ['मुझे कितने रुपये मिलेंगे?', 'refund'],
    ['meri train kab hai', 'time'],
    ['what time does it leave', 'time'],
    ['mera coach kaunsa hai', 'seat'],
    ['berth kisko milegi', 'how'],
    ['kab tak lauta sakte hain', 'deadline'],
    ['until when can I return it', 'deadline'],
    ['refund zero kyun hai', 'why'],
    ['ट्रेन कहाँ जाएगी', 'train'],
  ])('%s → %s', (said, q) => expect(askedQuestion(said)).toBe(q))

  it('ignores plain answers', () => {
    expect(askedQuestion('haan')).toBeNull()
    expect(askedQuestion('नहीं')).toBeNull()
  })
})

describe('questions never release a berth', () => {
  it('treats "haan, kitna milega?" as a question', () => {
    expect(isAsking('haan, kitna milega?')).toBe(true)
  })
  it('treats "haan berth lauta do" as an answer', () => {
    expect(isAsking('haan berth lauta do')).toBe(false)
    expect(yesNo('haan berth lauta do')).toBe('yes')
  })
})

describe('answer', () => {
  const now = Date.now()
  const found = lookupPnr('4527891023', now)
  if (!found.ok) throw new Error('demo PNR must resolve')
  const o = offerFor(found.ticket, now)

  it('speaks both refund figures', () => {
    const a = answer('en', 'refund', o)
    expect(a).toContain(`${o.total.toLocaleString('en-IN')} rupees`)
    expect(a).toContain('0 rupees')
  })
  it('asks for the PNR when a ticket question comes first', () => {
    expect(answer('hi', 'seat', null)).toContain('पीएनआर')
  })
  it('answers general questions without a ticket', () => {
    expect(answer('en', 'why', null)).toMatch(/Tatkal/)
  })
})

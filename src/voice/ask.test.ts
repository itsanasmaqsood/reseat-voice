import { describe, expect, it } from 'vitest'
import { isEcho, askedQuestion, isAsking, pickTrip, wantsLanguage, yesNo } from './parse'
import { answer, offerFor } from './script'
import { lookupPnr, myTrips } from '../domain/tickets'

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
  it('asks which trip when a ticket question comes first', () => {
    expect(answer('hi', 'seat', null)).toContain('शहर')
  })
  it('answers general questions without a ticket', () => {
    expect(answer('en', 'why', null)).toMatch(/Tatkal/)
  })
})

describe('pickTrip: no PNR needed', () => {
  const trips = myTrips(Date.now())
  it.each([
    ['mumbai wali ticket', '4527891023'],
    ['मुंबई वाली टिकट नहीं जा पाऊँगा', '4527891023'],
    ['kolkata ki rajdhani', '6812340099'],
    ['चेन्नई वाली', '8890457711'],
    ['PNR 6812340099', '6812340099'],
  ])('%s', (said, pnr) => expect(pickTrip(said, trips)?.pnr).toBe(pnr))
  it('asks again when nothing matches', () => expect(pickTrip('meri ticket', trips)).toBeNull())
})

describe('wantsLanguage', () => {
  it('switches on request', () => {
    expect(wantsLanguage('can you speak in Hindi?')).toBe('hi')
    expect(wantsLanguage('इंग्लिश में बोलो')).toBe('en')
    expect(wantsLanguage('mumbai wali')).toBeNull()
  })
})

describe('isEcho', () => {
  const said = 'कौन सी टिकट, समझ नहीं आया। शहर का नाम बोलिए, जैसे मुंबई वाली।'
  it('ignores ReSeat hearing itself', () => expect(isEcho('शहर का नाम बोलिए जैसे मुंबई वाली', said)).toBe(true))
  it('keeps a real answer that shares a word', () => expect(isEcho('मुंबई वाली टिकट नहीं जा पाऊँगा', said)).toBe(false))
  it('keeps short answers', () => expect(isEcho('मुंबई वाली', said)).toBe(false))
})

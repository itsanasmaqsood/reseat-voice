import { describe, expect, it } from 'vitest'
import { extractPnr, spokenDigits, wantsRepeat, yesNo } from './parse'

describe('extractPnr', () => {
  it.each([
    ['4527891023', '4527891023'],
    ['PNR hai 4527 891 023', '4527891023'],
    ['मेरा पीएनआर ४५२७८९१०२३ है', '4527891023'],
    ['char paanch do saat aath nau ek zero do teen', '4527891023'],
    ['चार पाँच दो सात आठ नौ एक शून्य दो तीन', '4527891023'],
    ['six eight one two three four zero zero double nine', '6812340099'],
    ['meri do tickets hain, PNR 6812340099', '6812340099'],
  ])('%s', (said, pnr) => expect(extractPnr(said)).toBe(pnr))

  it('rejects anything that is not exactly 10 digits', () => {
    expect(extractPnr('452789')).toBeNull()
    expect(extractPnr('meri ticket waapas karni hai')).toBeNull()
    expect(extractPnr('45278910231')).toBeNull()
  })
})

describe('spokenDigits', () => {
  it('handles डबल in Devanagari', () => expect(spokenDigits('डबल पाँच')).toBe('55'))
})

describe('yesNo', () => {
  it.each(['haan', 'Haan ji', 'हाँ', 'हां कर दो', 'yes please', 'theek hai'])('yes: %s', (s) =>
    expect(yesNo(s)).toBe('yes'),
  )
  it.each(['nahi', 'नहीं', 'no', 'mat karo', 'cancel'])('no: %s', (s) => expect(yesNo(s)).toBe('no'))
  it('no beats yes, so a confused answer never surrenders a ticket', () =>
    expect(yesNo('haan nahi nahi')).toBe('no'))
  it('unclear stays unclear', () => expect(yesNo('kitna paisa milega')).toBeNull())
})

describe('wantsRepeat', () => {
  it.each(['dobara boliye', 'फिर से', 'repeat'])('%s', (s) => expect(wantsRepeat(s)).toBe(true))
})

/**
 * Turning what a passenger said into something the app can act on.
 *
 * Speech recognisers return digits as digits most of the time, but not always:
 * Hindi users say "चार पाँच दो सात", Devanagari digits come back as ४५२७, and
 * people split a PNR into chunks ("4527 891 023"). All of those must land on the
 * same 10 digits. Pure functions, so every case is a unit test.
 */

const WORD_DIGITS: Record<string, string> = {
  // English
  zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
  // Hindi, Devanagari
  शून्य: '0', जीरो: '0', ज़ीरो: '0', एक: '1', दो: '2', तीन: '3', चार: '4', पांच: '5', पाँच: '5',
  छह: '6', छः: '6', छे: '6', सात: '7', आठ: '8', नौ: '9',
  // Hindi, romanised (what recognisers often return in en-IN)
  shunya: '0', ek: '1', do: '2', teen: '3', char: '4', chaar: '4', paanch: '5', panch: '5',
  chhe: '6', chah: '6', saat: '7', aath: '8', nau: '9',
}

const DEVANAGARI_DIGITS = '०१२३४५६७८९'

/** Every digit the passenger said, in order, from any mix of numerals and words. */
export function spokenDigits(text: string): string {
  const normalised = text
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)))
    // "double five" → "5 5", a common way to read numbers aloud in India
    // (^|\s), not \b: JS \b does not see Devanagari letters as word characters.
    .replace(/(^|\s)(double|डबल)\s+(\S+)/g, '$1$3 $3')

  let out = ''
  for (const token of normalised.split(/[\s,.\-–]+/)) {
    if (/^\d+$/.test(token)) out += token
    else if (WORD_DIGITS[token]) out += WORD_DIGITS[token]
  }
  return out
}

/** A 10-digit PNR if the utterance contains exactly one, otherwise null. */
export function extractPnr(text: string): string | null {
  // Numerals alone first: "meri do tickets, PNR 4527891023" must not pick up the "do".
  const numerals = (text.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d))).match(/\d/g) ?? []).join('')
  if (numerals.length === 10) return numerals
  const digits = spokenDigits(text)
  return digits.length === 10 ? digits : null
}

export type YesNo = 'yes' | 'no' | null

const YES = [
  'haan', 'han', 'ha', 'haa', 'hanji', 'haanji', 'ji', 'yes', 'yeah', 'yep', 'ok', 'okay',
  'theek', 'thik', 'sure', 'confirm', 'kar', 'karo', 'kardo', 'हाँ', 'हां', 'हा', 'जी', 'ठीक',
  'करो', 'कर', 'कीजिए', 'ओके',
]
const NO = [
  'nahi', 'nahin', 'na', 'no', 'nope', 'mat', 'ruko', 'cancel', 'stop', 'नहीं', 'नही', 'ना',
  'मत', 'रुको', 'रुकिए',
]

/**
 * Did they agree? "No" wins over "yes" when both appear, because
 * "nahi, haan nahi karna" must never surrender a ticket.
 */
export function yesNo(text: string): YesNo {
  const tokens = text.toLowerCase().split(/[\s,.!?।]+/).filter(Boolean)
  if (tokens.some((t) => NO.includes(t))) return 'no'
  if (tokens.some((t) => YES.includes(t))) return 'yes'
  return null
}

/** Asking to hear the last thing again. */
export function wantsRepeat(text: string): boolean {
  return /\b(repeat|again|dobara|phir se|fir se)\b|दोबारा|फिर से/i.test(text)
}

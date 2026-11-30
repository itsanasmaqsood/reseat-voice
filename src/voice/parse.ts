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

export type Question = 'refund' | 'time' | 'seat' | 'train' | 'deadline' | 'how' | 'why'

// Order matters: the first group with a hit wins, most specific first.
const QUESTIONS: Array<[Question, string[]]> = [
  ['why', ['kyun', 'kyon', 'kyu', 'why', 'क्यों', 'क्यूँ', 'क्यू']],
  ['deadline', ['kab tak', 'until when', 'till when', 'by when', 'last time', 'deadline', 'chart', 'how long', 'कब तक', 'चार्ट', 'आख़िरी', 'आखिरी']],
  ['how', ['kisko', 'kise', 'kaise', 'how does', 'how do', 'what happens', 'who gets', 'kya hoga', 'किसको', 'किसे', 'कैसे', 'क्या होगा']],
  ['refund', ['kitna', 'kitne', 'paisa', 'paise', 'refund', 'money', 'how much', 'rupay', 'rupee', 'bonus', 'कितना', 'कितने', 'पैसा', 'पैसे', 'रिफ़ंड', 'रिफंड', 'रुपये', 'बोनस']],
  ['time', ['kab', 'time', 'samay', 'baje', 'when', 'what time', 'date', 'कब', 'समय', 'टाइम', 'बजे', 'तारीख']],
  ['seat', ['coach', 'berth', 'seat', 'dabba', 'कोच', 'बर्थ', 'सीट', 'डिब्बा']],
  ['train', ['train', 'gaadi', 'gadi', 'kahan', 'where', 'route', 'ट्रेन', 'गाड़ी', 'गाडी', 'कहाँ', 'कहां']],
]

/** Which question did they ask, if any? Questions never change anything, so they are checked before yes/no. */
export function askedQuestion(text: string): Question | null {
  const t = ` ${text.toLowerCase().replace(/[,.!?।]+/g, ' ').replace(/\s+/g, ' ')} `
  for (const [q, words] of QUESTIONS) {
    if (words.some((w) => t.includes(/^[a-z ]+$/.test(w) ? ` ${w} ` : w))) return q
  }
  return null
}

const ASKING = /\?|(^|\s)(kya|kitna|kitne|kab|kaise|kyun|kyon|kyu|kisko|kise|kahan|kaun|kaunsa|kaunsi|what|how|when|why|which|who|where|क्या|कितना|कितने|कब|कैसे|क्यों|किसको|किसे|कहाँ|कहां|कौन|कौनसा|कौनसी)(\s|$)/i

/** Is this phrased as a question? "Haan, berth lauta do" names a berth but is an answer, not a question. */
export function isAsking(text: string): boolean {
  return ASKING.test(text.toLowerCase().replace(/[,.!।]+/g, ' '))
}

// Every way a passenger might name a trip: city (English, Hindi, old names), train name, number.
const TRIP_WORDS: Record<string, string[]> = {
  t12925: ['mumbai', 'bombay', 'bambai', 'paschim', '12925', 'मुंबई', 'मुम्बई', 'बंबई', 'बम्बई', 'पश्चिम'],
  t12302: ['kolkata', 'calcutta', 'howrah', 'rajdhani', '12302', 'कोलकाता', 'कलकत्ता', 'हावड़ा', 'हावडा', 'राजधानी'],
  t12658: ['chennai', 'madras', 'bengaluru', 'bangalore', 'bengaluru mail', '12658', 'चेन्नई', 'मद्रास', 'बेंगलुरु', 'बैंगलोर', 'बंगलौर'],
  t12951: ['12951', 'waiting', 'वेटिंग'],
}

/** Which of my trips did they mean? A spoken PNR still works; otherwise city or train name. */
export function pickTrip<T extends { pnr: string; trainId: string }>(text: string, trips: T[]): T | null {
  const pnr = extractPnr(text)
  if (pnr) return trips.find((t) => t.pnr === pnr) ?? null
  const said = text.toLowerCase()
  const hits = trips.filter((t) => (TRIP_WORDS[t.trainId] ?? []).some((w) => said.includes(w)))
  return hits.length === 1 ? hits[0] : null
}

/** "Hindi mein bolo" / "speak English": switch the conversation language. */
export function wantsLanguage(text: string): 'hi' | 'en' | null {
  const t = text.toLowerCase()
  if (/hindi|हिंदी|हिन्दी/.test(t)) return 'hi'
  if (/english|angrezi|अंग्रेज़ी|अंग्रेजी|इंग्लिश/.test(t)) return 'en'
  return null
}

export type SmallTalk = 'hello' | 'who' | 'help' | 'thanks'

/** Everyday talk that is not about a ticket. Answered like a person would, never with "say your PNR". */
export function smallTalk(text: string): SmallTalk | null {
  const t = ` ${text.toLowerCase().replace(/[,.!?।]+/g, ' ')} `
  if (/ (thank|thanks|shukriya|dhanyavad|dhanyawad) |शुक्रिया|धन्यवाद/.test(t)) return 'thanks'
  if (/ (who are you|kaun ho|your name|naam kya) |कौन हो|आप कौन|नाम क्या/.test(t)) return 'who'
  if (/ (help|madad|what can you do|kya kar sakte) |मदद|क्या कर सकते|क्या कर सकती/.test(t)) return 'help'
  if (/ (hello|hi|hey|namaste|namaskar) |नमस्ते|नमस्कार|हेलो|हैलो/.test(t)) return 'hello'
  return null
}

const words = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean)

/** Did the mic just hear ReSeat's own last line? Most of the words match it. */
export function isEcho(heard: string, lastSaid: string): boolean {
  const h = words(heard)
  if (h.length < 3) return false
  const said = new Set(words(lastSaid))
  return h.filter((w) => said.has(w)).length / h.length >= 0.7
}

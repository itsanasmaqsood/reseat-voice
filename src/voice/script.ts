import type { BookedTicket } from '../domain/types'
import type { LookupFailure } from '../domain/tickets'
import { findTrain, station } from '../domain/catalog'
import { handBackOutcome } from '../domain/pricing'
import { newPilotBudget, quote, type Quote } from '../domain/ledger'
import { paiseToRupees, rupeesToPaise } from '../domain/money'

/**
 * Everything ReSeat says out loud, in Hindi and English.
 *
 * Written to be heard, not read: short sentences, amounts as "1100 rupaye"
 * (a speech engine reads "₹1,100" inconsistently), and the one question that
 * matters, "haan ya nahi", always last so the passenger answers it.
 */

export type VoiceLang = 'hi' | 'en'

export const SPEECH_LOCALE: Record<VoiceLang, string> = { hi: 'hi-IN', en: 'en-IN' }

/** Fictional pilot fund. Reserved before an offer is spoken, never promised beyond it. */
export const PILOT_FUND_RUPEES = 50000

export interface Offer {
  ticket: BookedTicket
  /** What cancelling today returns under the published rules. */
  cancelRefund: number
  ordinaryRefund: number
  pilotBenefit: number
  total: number
  quote: Quote
}

export function offerFor(ticket: BookedTicket, now: number): Offer {
  const outcome = handBackOutcome({
    fare: ticket.fare,
    klass: ticket.klass,
    quota: ticket.quota,
    msToDeparture: ticket.departsAt - now,
  })
  // The berth usually goes to someone already on the waiting list, who has paid
  // already, so no new fare comes in. The bonus is funded only by the pilot.
  const q = quote({
    fare: rupeesToPaise(ticket.fare),
    ordinaryRefund: rupeesToPaise(outcome.statutory.refund),
    recipientAlreadyPaid: true,
    budget: newPilotBudget(rupeesToPaise(PILOT_FUND_RUPEES)),
  })
  return {
    ticket,
    cancelRefund: outcome.statutory.refund,
    ordinaryRefund: paiseToRupees(q.ordinaryRefund),
    pilotBenefit: paiseToRupees(q.pilotBenefit),
    total: paiseToRupees(q.total),
    quote: q,
  }
}

const money = (lang: VoiceLang, n: number) =>
  lang === 'hi' ? `${Math.round(n)} रुपये` : `${Math.round(n).toLocaleString('en-IN')} rupees`

function when(lang: VoiceLang, ms: number): string {
  const d = new Date(ms)
  const locale = SPEECH_LOCALE[lang]
  const date = d.toLocaleDateString(locale, { day: 'numeric', month: 'long' })
  const time = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: lang !== 'hi' })
  return lang === 'hi' ? `${date}, ${time} बजे` : `${date} at ${time}`
}

export const say = {
  greet: (l: VoiceLang) =>
    l === 'hi'
      ? 'नमस्ते, मैं रीसीट हूँ। जिस ट्रेन टिकट पर आप सफ़र नहीं कर पाएँगे, उसका दस अंकों का पीएनआर बोलिए।'
      : "Hello, I'm ReSeat. Tell me the ten-digit PNR of the train ticket you can't use.",

  didNotCatch: (l: VoiceLang) =>
    l === 'hi'
      ? 'पीएनआर समझ नहीं आया। दस अंक धीरे-धीरे बोलिए।'
      : "I didn't catch a ten-digit PNR. Please say the digits slowly.",

  silence: (l: VoiceLang) =>
    l === 'hi' ? 'मुझे कुछ सुनाई नहीं दिया। फिर से बोलिए।' : "I didn't hear anything. Please try again.",

  lookupFailed: (l: VoiceLang, code: LookupFailure) => {
    const hi: Record<LookupFailure, string> = {
      MALFORMED: 'पीएनआर में ठीक दस अंक होते हैं। फिर से बोलिए।',
      NOT_FOUND: 'इस पीएनआर पर कोई बुकिंग नहीं मिली। स्क्रीन पर दिए डेमो पीएनआर में से एक बोलिए।',
      NOT_CONFIRMED: 'यह टिकट वेटिंग में है, इसमें लौटाने के लिए कोई बर्थ नहीं है। कोई कन्फ़र्म टिकट का पीएनआर बोलिए।',
      DEPARTED: 'यह ट्रेन निकल चुकी है। कोई और पीएनआर बोलिए।',
      TOO_LATE: 'इस ट्रेन का चार्ट बन चुका है, अब बर्थ नहीं लौटाई जा सकती।',
      ALREADY_LISTED: 'यह बर्थ पहले ही लौटाई जा चुकी है।',
    }
    const en: Record<LookupFailure, string> = {
      MALFORMED: 'A PNR has exactly ten digits. Please say it again.',
      NOT_FOUND: 'No booking found for that PNR. Please say one of the demo PNRs on the screen.',
      NOT_CONFIRMED: 'That ticket is waitlisted, so it has no berth to give back. Please say a confirmed PNR.',
      DEPARTED: 'That train has already left. Please say another PNR.',
      TOO_LATE: "This train's chart is already prepared, so the berth can no longer be returned.",
      ALREADY_LISTED: 'That berth has already been returned.',
    }
    return (l === 'hi' ? hi : en)[code]
  },

  offer: (l: VoiceLang, o: Offer) => {
    const train = findTrain(o.ticket.trainId)
    const route = train ? `${station(train.fromCode).city} → ${station(train.toCode).city}` : ''
    const name = train ? `${train.number} ${train.name}` : o.ticket.trainId
    const t = o.ticket
    if (l === 'hi') {
      return [
        `टिकट मिल गया: ${name}, ${route}, ${when(l, t.departsAt)}, कोच ${t.coach}, बर्थ ${t.berth}।`,
        `अभी कैंसल करने पर आपको ${money(l, o.cancelRefund)} मिलेंगे।`,
        o.pilotBenefit > 0
          ? `बर्थ लौटाने पर आपको ${money(l, o.total)} मिलेंगे: ${money(l, o.ordinaryRefund)} नियम वाला रिफ़ंड, और ${money(l, o.pilotBenefit)} पायलट बोनस।`
          : `बर्थ लौटाने पर आपको ${money(l, o.total)} मिलेंगे। पायलट बोनस अभी उपलब्ध नहीं है।`,
        'बर्थ रेलवे की वेटिंग लिस्ट में अगले यात्री को जाएगी।',
        'क्या आप बर्थ लौटाना चाहते हैं? हाँ या नहीं बोलिए।',
      ].join(' ')
    }
    return [
      `Found it: ${name}, ${route}, ${when(l, t.departsAt)}, coach ${t.coach}, berth ${t.berth}.`,
      `If you cancel now, you get ${money(l, o.cancelRefund)}.`,
      o.pilotBenefit > 0
        ? `If you give the berth back, you get ${money(l, o.total)}: ${money(l, o.ordinaryRefund)} ordinary refund, plus a ${money(l, o.pilotBenefit)} pilot bonus.`
        : `If you give the berth back, you get ${money(l, o.total)}. The pilot bonus is not available right now.`,
      "The berth goes to the next passenger on the railway's own waiting list.",
      'Do you want to give the berth back? Say yes or no.',
    ].join(' ')
  },

  confirmAgain: (l: VoiceLang) =>
    l === 'hi' ? 'कृपया सिर्फ़ हाँ या नहीं बोलिए।' : 'Please just say yes or no.',

  done: (l: VoiceLang, o: Offer, reference: string) =>
    l === 'hi'
      ? `हो गया। रेलवे ने आपकी बर्थ वापस ले ली है। आपका रेफ़रेंस है ${spell(reference)}। ${money(l, o.total)} आपके खाते में आएँगे, और एसएमएस भी आएगा।`
      : `Done. The railway has taken the berth back. Your reference is ${spell(reference)}. ${money(l, o.total)} will reach your account, and you'll get an SMS.`,

  kept: (l: VoiceLang) =>
    l === 'hi'
      ? 'ठीक है, कुछ नहीं बदला। टिकट आपके पास ही है।'
      : 'Okay, nothing has changed. The ticket is still yours.',
}

/** "RS-7KQ2M" → "R S 7 K Q 2 M", so a speech engine reads it letter by letter. */
export function spell(reference: string): string {
  return reference.replace(/-/g, '').split('').join(' ')
}

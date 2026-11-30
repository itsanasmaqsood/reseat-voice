import type { BookedTicket } from '../domain/types'
import type { LookupFailure } from '../domain/tickets'
import type { Question, SmallTalk } from './parse'
import { CHART_PREPARATION } from '../domain/time'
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

const HINDI_CITY: Record<string, string> = {
  Delhi: 'दिल्ली', Mumbai: 'मुंबई', Kolkata: 'कोलकाता', Bengaluru: 'बेंगलुरु', Chennai: 'चेन्नई',
  Pune: 'पुणे', Ahmedabad: 'अहमदाबाद', Jaipur: 'जयपुर',
}
const city = (l: VoiceLang, code: string) => {
  const c = station(code).city
  return l === 'hi' ? (HINDI_CITY[c] ?? c) : c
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
  greet: (l: VoiceLang, trips: BookedTicket[]) => {
    const cities = trips
      .filter((t) => t.bookingStatus === 'CONFIRMED')
      .map((t) => {
        const tr = findTrain(t.trainId)
        return tr ? city(l, tr.toCode) : t.trainId
      })
    const list = cities.length > 1 ? `${cities.slice(0, -1).join(', ')} ${l === 'hi' ? 'और' : 'and'} ${cities.at(-1)}` : cities.join('')
    return l === 'hi'
      ? `नमस्ते, मैं रीसीट हूँ। आपके नाम पर ${cities.length} कन्फ़र्म टिकट हैं: ${list} की। कौन सी यात्रा नहीं कर पाएँगे? बस शहर का नाम बोलिए, या कुछ भी पूछिए।`
      : `Hello, I'm ReSeat. You have ${cities.length} confirmed tickets: to ${list}. Which trip can't you make? Just say the city, or ask me anything.`
  },

  didNotCatch: (l: VoiceLang) =>
    l === 'hi'
      ? 'कौन सी टिकट, समझ नहीं आया। शहर का नाम बोलिए, जैसे मुंबई वाली।'
      : "I didn't catch which ticket. Say the city, like 'the Mumbai one'.",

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
    const route = train ? `${city(l, train.fromCode)} → ${city(l, train.toCode)}` : ''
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
        'कुछ पूछना हो तो पूछिए, या बर्थ लौटाने के लिए हाँ या नहीं बोलिए।',
      ].join(' ')
    }
    return [
      `Found it: ${name}, ${route}, ${when(l, t.departsAt)}, coach ${t.coach}, berth ${t.berth}.`,
      `If you cancel now, you get ${money(l, o.cancelRefund)}.`,
      o.pilotBenefit > 0
        ? `If you give the berth back, you get ${money(l, o.total)}: ${money(l, o.ordinaryRefund)} ordinary refund, plus a ${money(l, o.pilotBenefit)} pilot bonus.`
        : `If you give the berth back, you get ${money(l, o.total)}. The pilot bonus is not available right now.`,
      "The berth goes to the next passenger on the railway's own waiting list.",
      'Ask me anything about it, or say yes to give the berth back, or no to keep it.',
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

/**
 * Answers to questions asked out loud. With no ticket yet, only the general
 * questions get an answer; the rest ask for the PNR first.
 */
export function answer(l: VoiceLang, q: Question, o: Offer | null): string {
  const hi = l === 'hi'
  if (q === 'how')
    return hi
      ? 'आप बर्थ लौटाते हैं, रेलवे उसे अपनी वेटिंग लिस्ट के अगले यात्री को दे देता है। टिकट किसी और को बेचा नहीं जाता, और आपको नियम वाला रिफ़ंड और पायलट बोनस मिलता है।'
      : "You give the berth back and the railway gives it to the next passenger on its own waiting list. Nothing is sold to a stranger, and you get the ordinary refund plus a pilot bonus."
  if (q === 'why' && (!o || o.cancelRefund === 0))
    return hi
      ? 'कन्फ़र्म तत्काल टिकट कैंसल करने पर, और किसी भी कन्फ़र्म टिकट को चलने से चार घंटे के अंदर कैंसल करने पर, रेलवे के नियम से कुछ वापस नहीं मिलता। इसलिए लोग कैंसल नहीं करते और बर्थ खाली जाती है।'
      : 'Under the railway refund rules, a confirmed Tatkal ticket, or any confirmed ticket cancelled within four hours of departure, refunds nothing. So people do not cancel, and the berth travels empty.'
  if (!o)
    return hi ? 'पहले बताइए किस शहर वाली टिकट की बात है।' : 'First tell me which trip, by city.'
  const t = o.ticket
  const train = findTrain(t.trainId)
  switch (q) {
    case 'refund':
    case 'why':
      return hi
        ? `कैंसल करने पर ${money(l, o.cancelRefund)}। बर्थ लौटाने पर ${money(l, o.total)}, यानी ${money(l, o.ordinaryRefund)} रिफ़ंड और ${money(l, o.pilotBenefit)} बोनस।`
        : `Cancelling gives ${money(l, o.cancelRefund)}. Giving the berth back gives ${money(l, o.total)}: ${money(l, o.ordinaryRefund)} refund and ${money(l, o.pilotBenefit)} bonus.`
    case 'time':
      return hi ? `आपकी ट्रेन ${when(l, t.departsAt)} चलेगी।` : `Your train leaves on ${when(l, t.departsAt)}.`
    case 'seat':
      return hi ? `कोच ${t.coach}, बर्थ ${t.berth}, क्लास ${t.klass}।` : `Coach ${t.coach}, berth ${t.berth}, class ${t.klass}.`
    case 'train':
      return train
        ? hi
          ? `ट्रेन ${train.number} ${train.name}, ${city(l, train.fromCode)} से ${city(l, train.toCode)}।`
          : `Train ${train.number} ${train.name}, from ${station(train.fromCode).city} to ${station(train.toCode).city}.`
        : t.trainId
    case 'deadline':
      return hi
        ? `चार्ट ${when(l, t.departsAt - CHART_PREPARATION)} बनेगा। उससे पहले बर्थ लौटा सकते हैं।`
        : `The chart is prepared on ${when(l, t.departsAt - CHART_PREPARATION)}. You can give the berth back until then.`
  }
}

/** Small talk and off-topic questions get a real reply, then a gentle nudge back. */
export function chat(l: VoiceLang, kind: SmallTalk | 'offTopic'): string {
  const hi: Record<typeof kind, string> = {
    hello: 'नमस्ते जी!',
    who: 'मैं रीसीट हूँ, एक आवाज़ वाला सहायक। जिस ट्रेन टिकट पर आप नहीं जा पाएँगे, उसकी बर्थ मैं रेलवे को लौटाने में मदद करता हूँ, ताकि बर्थ खाली न जाए और आपको पैसा मिले।',
    help: 'मैं आपकी टिकट ढूँढ सकता हूँ, बता सकता हूँ कि कैंसल करने पर और बर्थ लौटाने पर कितना पैसा मिलेगा, ट्रेन कब है, और चार्ट कब बनेगा। फिर आपके हाँ कहने पर बर्थ लौटा देता हूँ।',
    thanks: 'आपका स्वागत है!',
    offTopic: 'माफ़ कीजिए, इसके बारे में मुझे जानकारी नहीं है। मैं सिर्फ़ ट्रेन टिकट और बर्थ लौटाने में मदद करता हूँ।',
  }
  const en: Record<typeof kind, string> = {
    hello: 'Hello!',
    who: "I'm ReSeat, a voice assistant. When you can't use a train ticket, I help you give the berth back to the railway, so it doesn't travel empty and you get paid.",
    help: 'I can find your ticket, tell you what you get if you cancel versus give the berth back, when your train leaves and when the chart is made. When you say yes, I return the berth.',
    thanks: "You're welcome!",
    offTopic: "Sorry, I don't know about that. I only help with train tickets and giving berths back.",
  }
  return (l === 'hi' ? hi : en)[kind]
}

/** After an answer, hand the decision back. */
export const askMore = (l: VoiceLang, haveOffer: boolean) =>
  haveOffer
    ? l === 'hi'
      ? 'और कुछ पूछना है? नहीं तो बर्थ लौटाने के लिए हाँ, रखने के लिए नहीं बोलिए।'
      : 'Anything else? Otherwise say yes to give the berth back, or no to keep it.'
    : l === 'hi'
      ? 'अब बताइए, कौन सी टिकट? शहर का नाम बोलिए।'
      : 'Now, which ticket? Just say the city.'

/** "RS-7KQ2M" → "R S 7 K Q 2 M", so a speech engine reads it letter by letter. */
export function spell(reference: string): string {
  return reference.replace(/-/g, '').split('').join(' ')
}

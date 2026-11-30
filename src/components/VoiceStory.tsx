import { useLang } from '../lib/i18n'
import { Container, ButtonLink } from './ui'

/**
 * The voice story on the landing page: the problem in numbers, a voice call
 * step by step, the published rules the money comes from, and how it holds up
 * outside a demo. Follows the site language switch, Hindi by default.
 */

type L = [hi: string, en: string]

function useHi() {
  return useLang().lang === 'hi'
}

function Kicker({ text, dark }: { text: L; dark?: boolean }) {
  const hi = useHi()
  return <p className={`text-[14px] font-bold tracking-wide ${dark ? 'text-accent' : 'text-brand'}`}>{text[hi ? 0 : 1]}</p>
}

export function VoiceStory() {
  return (
    <>
      <Problem />
      <Call />
      <Rules />
      <Field />
      <Sources />
    </>
  )
}

function Problem() {
  const hi = useHi()
  const pick = (l: L) => l[hi ? 0 : 1]
  const stats: Array<[L, L]> = [
    [['~2 करोड़', '~2 crore'], ['भारत में रोज़ की रेल यात्राएँ', 'rail journeys a day across India']],
    [['₹0', '₹0'], ['कन्फ़र्म तत्काल टिकट पर रिफ़ंड, कितना भी पहले कैंसल करें', 'refund on a confirmed Tatkal ticket, however early you cancel']],
    [['4 घंटे', '4 hours'], ['चलने से पहले, इसके बाद किसी कन्फ़र्म टिकट पर रिफ़ंड नहीं', 'before departure, every confirmed ticket stops refunding']],
    [['लाखों', 'Lakhs'], ['बर्थ हर महीने खाली जाती होंगी (हमारा अनुमान, पायलट में मापेंगे)', 'berths a month likely leave empty (our estimate, to be measured in the pilot)']],
  ]
  return (
    <section id="samasya" className="relative overflow-hidden bg-brand-deep py-16 text-white sm:py-24">
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -left-32 top-0 size-[460px] rounded-full bg-brand/35 blur-3xl" />
      <Container className="relative">
        <Kicker text={['समस्या', 'The problem']} dark />
        <h2 className="display mt-3 max-w-[760px] text-[30px] sm:text-[46px]">
          {pick(['कैंसल करो तो ₹0, न जाओ तो भी ₹0।', 'Cancel and get ₹0. Don’t show up, also ₹0.'])}
        </h2>
        <p className="mt-2 text-[18px] font-semibold text-white/75 sm:text-[21px]">
          {pick(['इसलिए कोई कैंसल नहीं करता, और बर्थ खाली जाती है।', 'So nobody cancels, and the berth travels empty.'])}
        </p>
        <p className="mt-5 max-w-[720px] text-[15.5px] leading-relaxed text-white/75">
          {pick([
            'तत्काल टिकट पर घर जा रहा एक मज़दूर बीमार पड़ जाता है। कैंसल करने पर कुछ नहीं मिलता, इसलिए वह बस नहीं जाता। बर्थ “बिकी हुई” रहती है, और उसी ट्रेन के RAC और वेटिंग वाले यात्री रह जाते हैं। जिनका सबसे ज़्यादा नुकसान होता है, वही ऑनलाइन फ़ॉर्म नहीं भर पाते।',
            'A worker going home on a Tatkal ticket falls ill. Cancelling returns nothing, so he simply doesn’t show up. The berth stays “sold”, while RAC and waitlisted passengers on the same train are refused. The people losing the most are the least able to fill an online form.',
          ])}
        </p>
        <div className="r-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([big, line]) => (
            <div key={line[1]} className="rounded-[22px] border border-dashed border-white/20 p-5">
              <div className="tnum text-[34px] font-extrabold leading-none text-accent">{pick(big)}</div>
              <p className="mt-3 text-[14px] leading-relaxed text-white/70">{pick(line)}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Call() {
  const hi = useHi()
  const pick = (l: L) => l[hi ? 0 : 1]
  const steps: Array<[string, L, L, L]> = [
    ['./art/door-speak.png', ['माइक दबाइए', 'Press the mic once'], ['“हेलो, आपके नाम पर 3 कन्फ़र्म टिकट हैं…”', '“Hello, you have 3 confirmed tickets…”'], ['रीसीट हिंदी में बात शुरू करता है और आपकी यात्राएँ बताता है। इस एक टैप के बाद सब बोलकर होता है।', 'ReSeat greets you and lists your trips. After this one tap, everything is spoken.']],
    ['./art/step-say.png', ['यात्रा का नाम बोलिए', 'Name the trip'], ['“मैं कल मुंबई नहीं जा पाऊँगा”', '“I can’t go to Mumbai tomorrow”'], ['पीएनआर याद रखने की ज़रूरत नहीं। शहर या ट्रेन का नाम काफ़ी है; पीएनआर बोलें तो वह भी चलता है।', 'No PNR to remember. A city or train name is enough; a spoken PNR also works.']],
    ['./art/step-ask.png', ['जो चाहें पूछिए', 'Ask anything'], ['“कितना पैसा मिलेगा?” “कब तक लौटा सकते हैं?”', '“How much do I get?” “Until when can I return it?”'], ['दोनों रकम बोलकर बताता है: कैंसल पर कितना, लौटाने पर कितना। सवाल पूछने से बर्थ कभी नहीं जाती।', 'Both amounts are spoken: what cancelling gives, and what giving back gives. A question never releases a berth.']],
    ['./art/step-haan.png', ['“हाँ” बोलिए', 'Say yes'], ['“हाँ, बर्थ लौटा दो”', '“Yes, give the berth back”'], ['बर्थ रेलवे की वेटिंग लिस्ट में जाती है और रेफ़रेंस बोला जाता है। “नहीं” हमेशा जीतता है।', 'The berth returns to the railway’s waiting list and a reference is spoken. “No” always wins.']],
  ]
  return (
    <section id="kaise" className="bg-canvas py-16 sm:py-24">
      <Container>
        <Kicker text={['कैसे काम करता है', 'How a voice call works']} />
        <h2 className="display mt-3 text-[30px] sm:text-[46px]">{pick(['फ़ॉर्म नहीं, एक मिनट की बातचीत।', 'No forms. One minute of talking.'])}</h2>
        <p className="mt-3 max-w-[680px] text-[15.5px] leading-relaxed text-ink-2">
          {pick([
            'आवाज़ सिर्फ़ बात करने का तरीका है। पैसा नीचे दिए रेलवे के नियमों से तय होता है, हर बार एक जैसा।',
            'Speech is only how the passenger talks to it. The money comes from the published refund rules below, computed the same way every time.',
          ])}
        </p>
        <ol className="r-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([art, title, quote, line], i) => (
            <li key={title[1]} className="group flex flex-col rounded-[26px] border border-line bg-surface p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="tnum text-[15px] font-extrabold text-brand">0{i + 1}</span>
                <img src={art} alt="" className="size-16 transition-transform duration-500 group-hover:scale-110" />
              </div>
              <h3 className="mt-4 text-[19px] font-extrabold leading-snug text-ink">{pick(title)}</h3>
              <p className="mt-3 rounded-xl bg-brand-soft px-3 py-2 text-[14px] font-semibold italic text-brand-deep">{pick(quote)}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-2">{pick(line)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/speak" size="lg">{pick(['बोलकर आज़माएँ', 'Try it by voice'])}</ButtonLink>
          <ButtonLink to="/demo" size="lg" variant="secondary">▶ {pick(['बिना माइक डेमो कॉल', 'Demo call, no mic'])}</ButtonLink>
        </div>
      </Container>
    </section>
  )
}

function Rules() {
  const hi = useHi()
  const pick = (l: L) => l[hi ? 0 : 1]
  const anyTicket: L = ['कोई भी कन्फ़र्म टिकट', 'Any confirmed ticket']
  const src: L = ['रिफ़ंड नियम 2015', 'Refund Rules 2015']
  const rows: Array<[L, L, L, L]> = [
    [['कन्फ़र्म तत्काल', 'Confirmed Tatkal'], ['कभी भी', 'Any time'], ['₹0', '₹0'], ['IRCTC तत्काल नियम', 'IRCTC Tatkal rules']],
    [anyTicket, ['चलने से 4 घंटे से कम पहले', 'Less than 4 hours before departure'], ['₹0', '₹0'], src],
    [anyTicket, ['4 से 12 घंटे पहले', '4 to 12 hours before'], ['किराए का 50%', '50% of fare'], src],
    [anyTicket, ['12 से 48 घंटे पहले', '12 to 48 hours before'], ['किराए का 75%', '75% of fare'], src],
    [anyTicket, ['48 घंटे से ज़्यादा पहले', 'More than 48 hours before'], ['किराया माइनस ₹60 से ₹240 (क्लास के हिसाब से)', 'Fare minus ₹60 to ₹240 by class'], src],
  ]
  const heads: L[] = [['#', '#'], ['टिकट', 'Ticket'], ['कब कैंसल किया', 'When cancelled'], ['आज का रिफ़ंड', 'Refund today'], ['नियम', 'Rule']]
  return (
    <section id="niyam" className="bg-canvas-2 py-16 sm:py-24">
      <Container>
        <Kicker text={['नियम', 'Where the money comes from']} />
        <h2 className="display mt-3 text-[30px] sm:text-[46px]">{pick(['आवाज़ सुनती है। पैसा नियम तय करते हैं।', 'Voice listens. Rules decide the money.'])}</h2>
        <p className="mt-3 max-w-[720px] text-[15.5px] leading-relaxed text-ink-2">
          {pick([
            'आज कैंसल करने पर कितना मिलता है, जैसा रीसीट गिनता है। बर्थ लौटाने पर ऊपर से पायलट बोनस मिलता है, जो बोलने से पहले एक तय फ़ंड से रखा जाता है, और कुल रकम कभी किराए से ज़्यादा नहीं होती।',
            'What cancelling returns today, as ReSeat computes it. Giving the berth back adds a pilot bonus on top, reserved from a fixed fund before it is spoken and capped so the total never exceeds the fare paid.',
          ])}
        </p>
        <div className="mt-8 overflow-x-auto rounded-[22px] border border-line bg-surface shadow-sm">
          <table className="w-full min-w-[640px] text-left text-[14.5px]">
            <thead className="bg-canvas-2 text-[12.5px] font-bold uppercase tracking-wide text-ink-3">
              <tr>
                {heads.map((h) => (
                  <th key={h[1]} className="px-5 py-3">{pick(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([t, when, refund, rule], i) => (
                <tr key={when[1]} className="border-t border-line">
                  <td className="tnum px-5 py-3.5 font-bold text-ink-3">{i + 1}</td>
                  <td className="px-5 py-3.5 font-semibold text-ink">{pick(t)}</td>
                  <td className="px-5 py-3.5 text-ink-2">{pick(when)}</td>
                  <td className={`tnum px-5 py-3.5 font-extrabold ${refund[1] === '₹0' ? 'text-danger' : 'text-ink'}`}>{pick(refund)}</td>
                  <td className="px-5 py-3.5 text-ink-3">{pick(rule)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  )
}

function Field() {
  const hi = useHi()
  const pick = (l: L) => l[hi ? 0 : 1]
  const items: Array<[L, L]> = [
    [['शोर वाली जगह', 'Noisy places'], ['बोलना शुरू करने के लिए 8 सेकंड रुकता है, और जवाब से पहले 1.5 सेकंड की चुप्पी। कुछ न सुने तो एक बार पूछता है, फिर टैप का इंतज़ार करता है।', 'It waits 8 seconds for you to start and 1.5 seconds of quiet before answering. If it hears nothing it asks once, then waits for a tap instead of nagging.']],
    [['अपनी ही आवाज़ नहीं सुनता', 'No talking to itself'], ['एक-एक वाक्य बोलता है और चुप होने के बाद ही सुनता है। माइक में अपनी आवाज़ आए तो उसे अनदेखा करता है।', 'It speaks one sentence at a time and listens only after it is silent. If the mic catches its own voice, it ignores it.']],
    [['देसी गिनती', 'Numbers as people say them'], ['“चार पाँच दो सात…”, “char paanch”, “double nine” और देवनागरी अंक, सब पीएनआर बन जाते हैं। शहर का नाम भी चलता है।', '“चार पाँच दो सात…”, “char paanch”, “double nine” and Devanagari digits all become a PNR. A city name works too.']],
    [['“नहीं” हमेशा जीतता है', 'No by mistake'], ['“नहीं, हाँ नहीं करना” पर टिकट आपके पास रहता है। “हाँ, कितना मिलेगा?” जैसे सवाल का जवाब मिलता है, बर्थ नहीं जाती।', '“नहीं, हाँ नहीं करना” keeps the ticket. A question like “हाँ, कितना मिलेगा?” gets an answer, never a release.']],
    [['बिना key, बिना सर्वर', 'No API key'], ['ब्राउज़र की अपनी हिंदी और अंग्रेज़ी आवाज़ से चलता है। docker compose up से शुरू होता है। जहाँ आवाज़ न चले, वहाँ टाइप कर सकते हैं।', 'Uses the browser’s own Hindi and English speech. Starts with docker compose up. Typing works where speech doesn’t.']],
    [['ईमानदार जवाब', 'Honest answers'], ['मौसम पूछें तो कहता है कि उसे नहीं पता, और बात वापस टिकट पर लाता है। “English में बोलो” कहने पर भाषा बदल जाती है।', 'Asked about the weather, it says it doesn’t know and brings you back. “हिंदी में बोलो” switches language mid-call.']],
  ]
  return (
    <section id="gaon" className="bg-canvas py-16 sm:py-24">
      <Container>
        <Kicker text={['असली भारत के लिए', 'Built for real use']} />
        <h2 className="display mt-3 text-[30px] sm:text-[46px]">{pick(['प्लेटफ़ॉर्म के लिए बना, स्टेज के लिए नहीं।', 'Built for the platform, not the stage.'])}</h2>
        <div className="r-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([title, line], i) => (
            <div key={title[1]} className="rounded-[24px] border border-line bg-surface p-6 shadow-sm">
              <span className="tnum text-[14px] font-extrabold text-brand">0{i + 1}</span>
              <h3 className="mt-2 text-[18px] font-extrabold text-ink">{pick(title)}</h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{pick(line)}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Sources() {
  const hi = useHi()
  return (
    <section className="border-t border-line bg-canvas-2 py-10">
      <Container>
        <p className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink-3">{hi ? 'स्रोत' : 'Sources'}</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-[14px] text-ink-2">
          <li>Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015</li>
          <li>{hi ? 'IRCTC कैंसलेशन और रिफ़ंड नियम, तत्काल सहित' : 'IRCTC cancellation and refund rules, including Tatkal'}</li>
          <li>{hi ? 'भारतीय रेल के सालाना यात्री आँकड़े (साल में लगभग 700 करोड़ यात्राएँ)' : 'Indian Railways annual passenger figures (about 700 crore journeys a year)'}</li>
        </ul>
      </Container>
    </section>
  )
}

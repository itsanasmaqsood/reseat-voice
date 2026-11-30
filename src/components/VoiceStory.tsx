import { Container, ButtonLink } from './ui'

/**
 * The voice story on the landing page: the problem in numbers, a voice call
 * step by step, the published rules the money comes from, and how it holds up
 * outside a demo. Hindi leads, English follows, for the people this is for.
 */

function Kicker({ hi, en, dark }: { hi: string; en: string; dark?: boolean }) {
  return (
    <p className={`text-[14px] font-bold tracking-wide ${dark ? 'text-accent' : 'text-brand'}`}>
      {hi} <span className={dark ? 'text-white/50' : 'text-ink-3'}>· {en}</span>
    </p>
  )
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
  const stats = [
    ['~2 करोड़', 'rail journeys a day across India'],
    ['₹0', 'refund on a confirmed Tatkal ticket, however early you cancel'],
    ['4 घंटे', 'before departure, every confirmed ticket stops refunding'],
    ['लाखों', 'berths a month likely leave empty (our estimate, to be measured in the pilot)'],
  ]
  return (
    <section id="samasya" className="relative overflow-hidden bg-brand-deep py-16 text-white sm:py-24">
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -left-32 top-0 size-[460px] rounded-full bg-brand/35 blur-3xl" />
      <Container className="relative">
        <Kicker hi="समस्या" en="the problem" dark />
        <h2 className="display mt-3 max-w-[760px] text-[30px] sm:text-[46px]">कैंसल करो तो ₹0, न जाओ तो भी ₹0।</h2>
        <p className="mt-2 text-[18px] font-semibold text-white/75 sm:text-[21px]">So nobody cancels, and the berth travels empty.</p>
        <p className="mt-5 max-w-[720px] text-[15.5px] leading-relaxed text-white/75">
          A worker going home on a Tatkal ticket falls ill. Cancelling returns nothing, so he simply doesn’t show up. The berth stays “sold”, while RAC and waitlisted
          passengers on the same train are refused. The people losing the most are the least able to fill an online form, so they ask an agent or a relative, or do nothing.
        </p>
        <div className="r-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([big, line]) => (
            <div key={line} className="rounded-[22px] border border-dashed border-white/20 p-5">
              <div className="tnum text-[34px] font-extrabold leading-none text-accent">{big}</div>
              <p className="mt-3 text-[14px] leading-relaxed text-white/70">{line}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Call() {
  const steps = [
    ['./art/door-speak.png', 'माइक दबाइए', 'Press the mic once', '“हेलो, आपके नाम पर 3 कन्फ़र्म टिकट हैं…”', 'ReSeat greets you in Hindi and lists your trips. After this one tap, everything is spoken.'],
    ['./art/step-say.png', 'यात्रा का नाम बोलिए', 'Name the trip', '“मैं कल मुंबई नहीं जा पाऊँगा”', 'No PNR to remember. A city or train name is enough; a spoken PNR also works.'],
    ['./art/step-ask.png', 'जो चाहें पूछिए', 'Ask anything', '“कितना पैसा मिलेगा?” “कब तक लौटा सकते हैं?”', 'Both numbers are spoken: what cancelling gives, and what giving back gives. Questions never release a berth.'],
    ['./art/step-haan.png', '“हाँ” बोलिए', 'Say yes', '“हाँ, बर्थ लौटा दो”', 'The berth returns to the railway’s waiting list and a reference is spoken. “नहीं” always wins.'],
  ]
  return (
    <section id="kaise" className="bg-canvas py-16 sm:py-24">
      <Container>
        <Kicker hi="कैसे काम करता है" en="how a voice call works" />
        <h2 className="display mt-3 text-[30px] sm:text-[46px]">फ़ॉर्म नहीं, एक मिनट की बातचीत।</h2>
        <p className="mt-3 max-w-[680px] text-[15.5px] leading-relaxed text-ink-2">
          Speech is only how the passenger talks to it. The money comes from the published refund rules below, computed the same way every time.
        </p>
        <ol className="r-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([art, hi, en, quote, line], i) => (
            <li key={en} className="group flex flex-col rounded-[26px] border border-line bg-surface p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="tnum text-[15px] font-extrabold text-brand">0{i + 1}</span>
                <img src={art} alt="" className="size-16 transition-transform duration-500 group-hover:scale-110" />
              </div>
              <h3 className="mt-4 text-[19px] font-extrabold leading-snug text-ink">{hi}</h3>
              <p className="text-[13.5px] font-semibold text-ink-3">{en}</p>
              <p className="mt-3 rounded-xl bg-brand-soft px-3 py-2 text-[14px] font-semibold italic text-brand-deep">{quote}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-2">{line}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/speak" size="lg">बोलकर आज़माएँ · Try it</ButtonLink>
          <ButtonLink to="/demo" size="lg" variant="secondary">▶ बिना माइक डेमो कॉल</ButtonLink>
        </div>
      </Container>
    </section>
  )
}

function Rules() {
  const rows = [
    ['Confirmed Tatkal', 'Any time', '₹0', 'IRCTC Tatkal rules'],
    ['Any confirmed ticket', 'Less than 4 hours before departure', '₹0', 'Refund Rules 2015'],
    ['Any confirmed ticket', '4 to 12 hours before', '50% of fare', 'Refund Rules 2015'],
    ['Any confirmed ticket', '12 to 48 hours before', '75% of fare', 'Refund Rules 2015'],
    ['Any confirmed ticket', 'More than 48 hours before', 'Fare minus ₹60 to ₹240 by class', 'Refund Rules 2015'],
  ]
  return (
    <section id="niyam" className="bg-canvas-2 py-16 sm:py-24">
      <Container>
        <Kicker hi="नियम" en="where the money comes from" />
        <h2 className="display mt-3 text-[30px] sm:text-[46px]">आवाज़ सुनती है। पैसा नियम तय करते हैं।</h2>
        <p className="mt-3 max-w-[720px] text-[15.5px] leading-relaxed text-ink-2">
          What cancelling returns today, as ReSeat computes it. Giving the berth back adds a pilot bonus on top, reserved from a fixed fund before it is spoken and capped so the
          total never exceeds the fare paid.
        </p>
        <div className="mt-8 overflow-x-auto rounded-[22px] border border-line bg-surface shadow-sm">
          <table className="w-full min-w-[640px] text-left text-[14.5px]">
            <thead className="bg-canvas-2 text-[12.5px] font-bold uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Ticket</th>
                <th className="px-5 py-3">When cancelled</th>
                <th className="px-5 py-3">Refund today</th>
                <th className="px-5 py-3">Rule</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([t, when, refund, rule], i) => (
                <tr key={when + t} className="border-t border-line">
                  <td className="tnum px-5 py-3.5 font-bold text-ink-3">{i + 1}</td>
                  <td className="px-5 py-3.5 font-semibold text-ink">{t}</td>
                  <td className="px-5 py-3.5 text-ink-2">{when}</td>
                  <td className={`tnum px-5 py-3.5 font-extrabold ${refund === '₹0' ? 'text-danger' : 'text-ink'}`}>{refund}</td>
                  <td className="px-5 py-3.5 text-ink-3">{rule}</td>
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
  const items = [
    ['शोर वाला स्टेशन', 'Noisy places', 'It waits 8 seconds for you to start and 1.5 seconds of quiet before answering. If it hears nothing it asks once, then waits for a tap instead of nagging.'],
    ['अपनी ही आवाज़ नहीं सुनता', 'No talking to itself', 'It speaks one sentence at a time and listens only after it is silent. If the mic catches its own voice, it ignores it.'],
    ['देसी गिनती', 'Numbers as people say them', '“चार पाँच दो सात…”, “char paanch”, “double nine” and Devanagari digits all become a PNR. A city name works too.'],
    ['“नहीं” हमेशा जीतता है', 'No by mistake', '“नहीं, हाँ नहीं करना” keeps the ticket. A question like “हाँ, कितना मिलेगा?” gets an answer, never a release.'],
    ['बिना key, बिना सर्वर', 'No API key', 'Uses the browser’s own Hindi and English speech. Starts with docker compose up. Typing works where speech doesn’t.'],
    ['ईमानदार जवाब', 'Honest answers', 'Asked about the weather, it says it doesn’t know and brings you back. “हिंदी में बोलो” switches language mid-call.'],
  ]
  return (
    <section id="gaon" className="bg-canvas py-16 sm:py-24">
      <Container>
        <Kicker hi="असली भारत के लिए" en="built for real use" />
        <h2 className="display mt-3 text-[30px] sm:text-[46px]">प्लेटफ़ॉर्म के लिए बना, स्टेज के लिए नहीं।</h2>
        <div className="r-stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([hi, en, line], i) => (
            <div key={en} className="rounded-[24px] border border-line bg-surface p-6 shadow-sm">
              <span className="tnum text-[14px] font-extrabold text-brand">0{i + 1}</span>
              <h3 className="mt-2 text-[18px] font-extrabold text-ink">{hi}</h3>
              <p className="text-[13.5px] font-semibold text-ink-3">{en}</p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{line}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Sources() {
  return (
    <section className="border-t border-line bg-canvas-2 py-10">
      <Container>
        <p className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink-3">Sources</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-[14px] text-ink-2">
          <li>Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015</li>
          <li>IRCTC cancellation and refund rules, including Tatkal</li>
          <li>Indian Railways annual passenger figures (about 700 crore journeys a year)</li>
        </ul>
      </Container>
    </section>
  )
}

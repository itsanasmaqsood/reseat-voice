import { useLang } from '../lib/i18n'
import { ButtonLink, Container } from '../components/ui'
import { HeroScene } from '../components/HeroScene'

/**
 * The landing page. One product, one action: talk to ReSeat.
 *
 * Every claim here matches the deck and the voice screen: the berth goes back
 * to the railway's own waiting list (never to another passenger), the passenger
 * gets the ordinary refund plus a capped pilot bonus, and nothing needs typing.
 */

export function Landing() {
  const { lang } = useLang()
  const hi = lang === 'hi'
  return (
    <>
      <Hero hi={hi} />
      <Steps hi={hi} />
      <Why hi={hi} />
      <ForWhom hi={hi} />
      <Closing hi={hi} />
    </>
  )
}

function Hero({ hi }: { hi: boolean }) {
  return (
    <section className="relative flex min-h-[calc(100svh-73px)] flex-col overflow-hidden">
      <HeroScene />
      <Container className="relative flex flex-1 items-center">
        <div className="r-rise mx-auto flex w-full max-w-[780px] flex-col items-center gap-5 pb-[26svh] pt-6 text-center sm:gap-6 sm:pt-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-surface/80 px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-brand backdrop-blur">
            <span className="r-pulse size-2 rounded-full bg-brand" />
            {hi ? 'बोलकर चलने वाला · हिंदी और English' : 'Voice first · Hindi and English'}
          </span>
          <h1 className="display text-[32px] leading-[1.06] sm:text-[54px] lg:text-[64px]">
            <span className="text-ink">{hi ? 'टिकट इस्तेमाल नहीं होगा?' : 'Can’t use your train ticket?'}</span>{' '}
            <span className="text-brand">{hi ? 'बोलकर बर्थ लौटाइए।' : 'Give the berth back by voice.'}</span>
          </h1>
          <p className="max-w-[600px] text-[15.5px] leading-relaxed text-ink-2 sm:text-[18.5px]">
            {hi
              ? 'तत्काल टिकट कैंसल करने पर कुछ नहीं मिलता, इसलिए बर्थ खाली जाती है। रीसीट से बस बोलिए: बर्थ वेटिंग वाले यात्री को जाती है, और आपको रिफ़ंड के साथ बोनस मिलता है।'
              : 'Cancelling a Tatkal ticket refunds nothing, so the berth travels empty. With ReSeat you just speak: the berth goes to a waitlisted passenger, and you get the refund plus a bonus.'}
          </p>
          <ButtonLink to="/speak" size="lg">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
            {hi ? 'बोलना शुरू करें' : 'Start speaking'}
          </ButtonLink>
          <p className="text-[14px] text-ink-3">
            {hi ? 'बोलिए, जैसे: ' : 'Say something like: '}
            <span className="font-semibold text-ink-2">“{hi ? 'मैं कल मुंबई नहीं जा पाऊँगा' : 'I can’t go to Mumbai tomorrow'}”</span>
          </p>
        </div>
      </Container>
    </section>
  )
}

function Steps({ hi }: { hi: boolean }) {
  const steps = hi
    ? [
        ['./art/step-say.png', 'यात्रा बताइए', '“मुंबई वाली टिकट।” पीएनआर याद रखने की ज़रूरत नहीं।'],
        ['./art/step-ask.png', 'जो चाहें पूछिए', '“कितना पैसा मिलेगा?” “कब तक लौटा सकते हैं?” जवाब बोलकर मिलता है।'],
        ['./art/step-haan.png', '“हाँ” बोलिए', 'बर्थ रेलवे की वेटिंग लिस्ट में जाती है। “नहीं” हमेशा जीतता है।'],
      ]
    : [
        ['./art/step-say.png', 'Name the trip', '“The Mumbai one.” No PNR to remember.'],
        ['./art/step-ask.png', 'Ask anything', '“How much do I get?” “Until when can I return it?” Answers come spoken.'],
        ['./art/step-haan.png', 'Say “haan”', 'The berth goes to the railway’s own waiting list. A “no” always wins.'],
      ]
  return (
    <section className="bg-canvas py-16 sm:py-24">
      <Container>
        <h2 className="display text-center text-[28px] sm:text-[40px]">{hi ? 'तीन बातें, कोई फ़ॉर्म नहीं' : 'Three things to say. No forms.'}</h2>
        <ol className="r-stagger mx-auto mt-10 grid max-w-[1000px] gap-5 sm:grid-cols-3">
          {steps.map(([art, title, line], i) => (
            <li key={title} className="group relative flex flex-col items-center rounded-[28px] border border-line bg-surface p-7 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
              <span className="absolute left-5 top-5 grid size-8 place-items-center rounded-full bg-brand-soft text-[14px] font-extrabold text-brand">{i + 1}</span>
              <img src={art} alt="" className="size-28 transition-transform duration-500 group-hover:scale-105" />
              <h3 className="mt-4 text-[19px] font-extrabold text-ink">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{line}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

function Why({ hi }: { hi: boolean }) {
  const facts = hi
    ? [
        ['₹0', 'कन्फ़र्म तत्काल टिकट कैंसल करने पर रिफ़ंड, कभी भी।'],
        ['₹0', 'किसी भी कन्फ़र्म टिकट पर, अगर ट्रेन चलने में 4 घंटे से कम बचे हों।'],
        ['खाली', 'इसलिए लोग कैंसल नहीं करते। बर्थ “बिकी हुई” रहती है और खाली जाती है।'],
      ]
    : [
        ['₹0', 'refund for cancelling a confirmed Tatkal ticket, at any time.'],
        ['₹0', 'for any confirmed ticket cancelled within 4 hours of departure.'],
        ['Empty', 'So nobody cancels. The berth stays “sold” and travels empty.'],
      ]
  return (
    <section className="relative overflow-hidden bg-brand-deep py-16 text-white sm:py-24">
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -right-32 -top-32 size-[420px] rounded-full bg-brand/40 blur-3xl" />
      <Container className="relative">
        <h2 className="display max-w-[680px] text-[28px] sm:text-[40px]">
          {hi ? 'प्लेटफ़ॉर्म पर लोग वेटिंग में खड़े हैं, और ट्रेन खाली बर्थ लेकर चल देती है।' : 'People wait on the platform while the train leaves with empty berths.'}
        </h2>
        <div className="r-stagger mt-10 grid gap-4 sm:grid-cols-3">
          {facts.map(([big, line]) => (
            <div key={line} className="rounded-[24px] border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
              <div className="tnum text-[44px] font-extrabold leading-none text-accent">{big}</div>
              <p className="mt-3 text-[15.5px] leading-relaxed text-white/80">{line}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-white/50">
          {hi ? 'स्रोत: भारतीय रेल (किराया वापसी) नियम 2015 और IRCTC तत्काल नियम।' : 'Source: Indian Railways (Refund of Fares) Rules 2015 and IRCTC Tatkal rules.'}
        </p>
      </Container>
    </section>
  )
}

function ForWhom({ hi }: { hi: boolean }) {
  const people = hi
    ? [
        ['./art/why-fare-back.png', 'जो सफ़र नहीं कर पाएँगे', 'मज़दूर, बुज़ुर्ग, छोटे शहरों के परिवार, जो फ़ॉर्म या अंग्रेज़ी ऐप नहीं चलाते। अब बस बोलना है।'],
        ['./art/why-seat-found.png', 'जो वेटिंग में हैं', 'उसी ट्रेन के RAC और वेटिंग वाले यात्रियों को खाली जाने वाली बर्थ मिलती है।'],
        ['./art/why-railway-earns.png', 'रेलवे', 'भरी हुई ट्रेनें, और सही जानकारी कि असल में कौन सफ़र कर रहा है।'],
      ]
    : [
        ['./art/why-fare-back.png', 'People who can’t travel', 'Workers, elderly passengers, small-town families who don’t use forms or English apps. Now they just speak.'],
        ['./art/why-seat-found.png', 'People on the waitlist', 'RAC and waitlisted passengers on the same train get the berth that would have travelled empty.'],
        ['./art/why-railway-earns.png', 'The railway', 'Fuller trains, and an honest picture of who is actually travelling.'],
      ]
  return (
    <section className="bg-canvas-2 py-16 sm:py-24">
      <Container>
        <h2 className="display text-center text-[28px] sm:text-[40px]">{hi ? 'किसकी मदद होती है' : 'Who it helps'}</h2>
        <div className="r-stagger mx-auto mt-10 grid max-w-[1000px] gap-5 sm:grid-cols-3">
          {people.map(([art, title, line]) => (
            <div key={title} className="flex flex-col rounded-[28px] bg-surface p-7 shadow-sm">
              <img src={art} alt="" className="size-20" />
              <h3 className="mt-4 text-[18px] font-extrabold text-ink">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{line}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

function Closing({ hi }: { hi: boolean }) {
  return (
    <section className="bg-canvas py-16 sm:py-24">
      <Container>
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 rounded-[32px] bg-gradient-to-br from-brand to-brand-deep px-6 py-12 text-center text-white shadow-lg sm:px-12">
          <img src="./art/door-speak.png" alt="" className="r-float size-20" />
          <h2 className="display text-[26px] sm:text-[36px]">{hi ? 'एक मिनट की बातचीत। बर्थ किसी के काम आएगी।' : 'One minute of talking. A berth someone needs.'}</h2>
          <ButtonLink to="/speak" size="lg" variant="secondary">
            {hi ? 'रीसीट से बात करें' : 'Talk to ReSeat'}
          </ButtonLink>
          <p className="max-w-[520px] text-[13px] leading-relaxed text-white/60">
            {hi
              ? 'यह एक स्वतंत्र प्रोटोटाइप है, भारतीय रेल या IRCTC से जुड़ा नहीं। सभी यात्री, टिकट और किराए काल्पनिक हैं।'
              : 'An independent prototype, not affiliated with Indian Railways or IRCTC. All passengers, tickets and fares are synthetic.'}
          </p>
        </div>
      </Container>
    </section>
  )
}

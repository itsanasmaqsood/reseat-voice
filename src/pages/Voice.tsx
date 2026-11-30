import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLang } from '../lib/i18n'
import { Container } from '../components/ui'
import { findTrain, station } from '../domain/catalog'
import { demoPnrs, lookupPnr, releaseReference } from '../domain/tickets'
import { rupees } from '../domain/pricing'
import { askedQuestion, extractPnr, isAsking, wantsRepeat, yesNo } from '../voice/parse'
import { answer, askMore, offerFor, say, SPEECH_LOCALE, type Offer, type VoiceLang } from '../voice/script'
import { useSpeech, type ListenError } from '../voice/useSpeech'

/**
 * The product: give back a train berth by talking.
 *
 * One conversation, three turns — PNR, the offer, haan/nahi — and nothing to
 * tap after the first press (the browser needs one tap before it may use the
 * microphone). Typing exists only as a fallback for browsers without speech
 * recognition and for people who cannot speak aloud where they are.
 */

type Phase = 'idle' | 'askPnr' | 'confirm' | 'done' | 'kept'
type Line = { who: 'app' | 'you'; text: string }

const MAX_SILENT_RETRIES = 2

export function Voice() {
  const { lang: uiLang, setLang } = useLang()
  const lang: VoiceLang = uiLang === 'hi' ? 'hi' : 'en'
  const speech = useSpeech()
  const [phase, setPhase] = useState<Phase>('idle')
  const [log, setLog] = useState<Line[]>([])
  const [offer, setOffer] = useState<Offer | null>(null)
  const [reference, setReference] = useState('')
  const [typed, setTyped] = useState('')
  const [micBlocked, setMicBlocked] = useState(false)
  const lastSaid = useRef('')
  const silent = useRef(0)
  const phaseRef = useRef<Phase>('idle')
  const offerRef = useRef<Offer | null>(null)
  const logEnd = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = logEnd.current?.parentElement
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' })
  }, [log, speech.interim])

  const go = (p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }

  async function appSays(text: string, thenListen: boolean) {
    lastSaid.current = text
    setLog((l) => [...l, { who: 'app', text }])
    await speech.speak(text, SPEECH_LOCALE[lang])
    if (thenListen && speech.supported && !micBlocked) void listenOnce()
  }

  async function listenOnce() {
    try {
      const heard = await speech.listen(SPEECH_LOCALE[lang])
      silent.current = 0
      void handle(heard)
    } catch (e) {
      const err = e as ListenError
      if (err === 'not-allowed') {
        setMicBlocked(true)
        return
      }
      // Silence: ask once or twice, then wait for a tap instead of nagging.
      if (err === 'no-speech' && silent.current < MAX_SILENT_RETRIES && phaseRef.current !== 'idle') {
        silent.current += 1
        void appSays(say.silence(lang), true)
      }
    }
  }

  async function handle(text: string) {
    setLog((l) => [...l, { who: 'you', text }])
    if (wantsRepeat(text)) return appSays(lastSaid.current, true)

    if (phaseRef.current === 'askPnr') {
      const pnr = extractPnr(text)
      const q = askedQuestion(text)
      if (!pnr && q) return appSays(`${answer(lang, q, null)} ${askMore(lang, false)}`, true)
      if (!pnr) return appSays(say.didNotCatch(lang), true)
      const found = lookupPnr(pnr, Date.now())
      if (!found.ok) return appSays(say.lookupFailed(lang, found.code), found.code !== 'TOO_LATE')
      const o = offerFor(found.ticket, Date.now())
      offerRef.current = o
      setOffer(o)
      go('confirm')
      return appSays(say.offer(lang, o), true)
    }

    if (phaseRef.current === 'confirm') {
      const o = offerRef.current
      const q = askedQuestion(text)
      // A question never gives the berth away: "haan, kitna milega?" gets an answer, not a release.
      if (q && (isAsking(text) || yesNo(text) === null)) return appSays(`${answer(lang, q, o)} ${askMore(lang, true)}`, true)
      const reply = yesNo(text)
      if (reply === 'yes' && o) {
        const ref = releaseReference()
        setReference(ref)
        go('done')
        return appSays(say.done(lang, o, ref), false)
      }
      if (reply === 'no') {
        go('kept')
        return appSays(say.kept(lang), false)
      }
      return appSays(say.confirmAgain(lang), true)
    }
  }

  function start() {
    speech.stop()
    setLog([])
    setOffer(null)
    offerRef.current = null
    setReference('')
    silent.current = 0
    go('askPnr')
    void appSays(say.greet(lang), true)
  }

  function submitTyped(e: FormEvent) {
    e.preventDefault()
    const text = typed.trim()
    if (!text || phase === 'idle') return
    setTyped('')
    speech.stop()
    void handle(text)
  }

  const finished = phase === 'done' || phase === 'kept'
  const micLabel = speech.listening
    ? lang === 'hi' ? 'सुन रहा हूँ…' : 'Listening…'
    : speech.speaking
      ? lang === 'hi' ? 'बोल रहा हूँ…' : 'Speaking…'
      : phase === 'idle' || finished
        ? lang === 'hi' ? 'बोलकर शुरू करें' : 'Tap and speak'
        : lang === 'hi' ? 'बोलने के लिए दबाएँ' : 'Tap to speak'

  function onMic() {
    if (phase === 'idle' || finished) return start()
    if (speech.listening) return speech.stop()
    speech.stop()
    void listenOnce()
  }


  const hi = lang === 'hi'
  const active = phase === 'askPnr' || phase === 'confirm'
  const step = phase === 'idle' || phase === 'askPnr' ? 0 : phase === 'confirm' ? 1 : 2
  const chips =
    phase === 'confirm'
      ? hi
        ? ['कितना पैसा मिलेगा?', 'ट्रेन कब है?', 'बर्थ किसको मिलेगी?', 'कब तक लौटा सकते हैं?']
        : ['How much do I get?', 'When is my train?', 'Who gets the berth?', 'Until when can I return it?']
      : hi
        ? ['रिफ़ंड ज़ीरो क्यों है?', 'यह कैसे काम करता है?']
        : ['Why is the refund zero?', 'How does this work?']

  function ask(text: string) {
    if (!active) return
    speech.stop()
    void handle(text)
  }

  function switchLang(l: VoiceLang) {
    speech.stop()
    setLang(l)
    go('idle')
    setLog([])
    setOffer(null)
  }

  const steps = hi ? ['पीएनआर बोलिए', 'पूछिए', 'हाँ / नहीं'] : ['Say PNR', 'Ask', 'Yes / No']
  const howTo = hi
    ? [
        ['१', 'पीएनआर बोलिए', '“चार पाँच दो सात…” या अंकों में'],
        ['२', 'कुछ भी पूछिए', '“कितना पैसा मिलेगा?”, “ट्रेन कब है?”'],
        ['३', 'हाँ या नहीं', '“नहीं” हमेशा जीतता है, गलती से टिकट नहीं जाएगा'],
      ]
    : [
        ['1', 'Say your PNR', '“four five two seven…” or digits'],
        ['2', 'Ask anything', '“How much do I get?”, “When is my train?”'],
        ['3', 'Yes or no', '“No” always wins, so a ticket never leaves by mistake'],
      ]

  return (
    <div className="relative overflow-hidden">
      {/* Same sky as the home page, so this reads as part of one product. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-gradient-to-b from-sky-soft via-aqua-soft/60 to-transparent" />
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -right-24 top-40 size-72 rounded-full bg-accent/15 blur-3xl [animation-delay:-9s]" />

      <Container className="relative py-8 sm:py-12">
        <header className="r-rise mx-auto flex max-w-[760px] flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-surface/80 px-3.5 py-1.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-brand backdrop-blur">
            <Wave on className="h-3.5" />
            {hi ? 'बोलकर चलने वाला' : 'Voice first'}
          </span>
          <h1 className="display text-[30px] sm:text-[46px]">
            <span className="text-ink">{hi ? 'टिकट इस्तेमाल नहीं होगा?' : 'Can’t use your ticket?'}</span>{' '}
            <span className="text-brand">{hi ? 'बस बोलिए।' : 'Just say so.'}</span>
          </h1>
          <p className="max-w-[580px] text-[15.5px] leading-relaxed text-ink-2 sm:text-[17.5px]">
            {hi
              ? 'पीएनआर बोलिए, जो चाहें पूछिए, फिर हाँ या नहीं। बर्थ वेटिंग वाले यात्री को जाती है, और आपको पैसा मिलता है।'
              : 'Say your PNR, ask anything, then say yes or no. The berth goes to a waitlisted passenger, and you get paid.'}
          </p>
          <div role="group" aria-label="Language" className="flex rounded-full border border-line-2 bg-surface p-1 text-[14px] font-bold shadow-xs">
            {(['hi', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                disabled={speech.listening || speech.speaking}
                onClick={() => switchLang(l)}
                className={`min-h-10 rounded-full px-5 transition-colors ${lang === l ? 'bg-brand text-white shadow-sm' : 'text-ink-2 hover:text-ink'}`}
              >
                {l === 'hi' ? 'हिंदी' : 'English'}
              </button>
            ))}
          </div>
        </header>

        <ol className="r-rise mx-auto mt-8 grid max-w-[560px] grid-cols-3 gap-2 [animation-delay:80ms]">
          {steps.map((label, i) => (
            <li key={label} className="flex flex-col items-center gap-2">
              <span className={`h-1.5 w-full rounded-full transition-colors duration-500 ${phase !== 'idle' && i <= step ? 'bg-brand' : 'bg-line-2'}`} />
              <span className={`text-[13px] font-bold ${phase !== 'idle' && i === step ? 'text-brand' : 'text-ink-3'}`}>{label}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="r-rise flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface shadow-md [animation-delay:140ms]">
            <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
              <img src="./art/logo-mark.png" alt="" className="size-9 rounded-xl" />
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-extrabold text-ink">ReSeat</div>
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-3">
                  <span className={`size-2 rounded-full ${speech.listening ? 'r-pulse bg-danger' : speech.speaking ? 'r-pulse bg-brand' : 'bg-green-600'}`} />
                  {speech.listening ? (hi ? 'सुन रहा है' : 'Listening') : speech.speaking ? (hi ? 'बोल रहा है' : 'Speaking') : hi ? 'तैयार' : 'Ready'}
                </div>
              </div>
              <Wave on={speech.speaking || speech.listening} className="h-6 text-brand" />
            </div>

            <div aria-live="polite" className="r-scroll flex h-[340px] flex-col gap-3 overflow-y-auto bg-canvas-2/60 px-4 py-5 sm:h-[380px] sm:px-5">
              {log.length === 0 && (
                <div className="r-fade m-auto flex max-w-[34ch] flex-col items-center gap-3 text-center">
                  <img src="./art/door-speak.png" alt="" className="r-float size-20" />
                  <p className="text-[15px] leading-relaxed text-ink-2">
                    {hi ? 'नीचे माइक दबाइए। रीसीट आपसे बात करेगा।' : 'Press the mic below. ReSeat will talk you through it.'}
                  </p>
                </div>
              )}
              {log.map((line, i) =>
                line.who === 'app' ? (
                  <div key={i} className="r-rise flex max-w-[90%] items-end gap-2 self-start">
                    <img src="./art/logo-mark.png" alt="" className="size-7 shrink-0 rounded-lg" />
                    <div className="rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-2.5 text-[15px] leading-relaxed text-ink shadow-xs">{line.text}</div>
                  </div>
                ) : (
                  <div key={i} className="r-rise max-w-[85%] self-end rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[15px] leading-relaxed text-white shadow-sm">
                    {line.text}
                  </div>
                ),
              )}
              {speech.interim && (
                <div className="max-w-[85%] self-end rounded-2xl rounded-br-md border border-dashed border-brand bg-brand-soft px-4 py-2.5 text-[15px] italic text-brand-deep">
                  {speech.interim}
                </div>
              )}
              <div ref={logEnd} />
            </div>

            <div className="flex flex-col items-center gap-4 border-t border-line px-5 pb-5 pt-6">
              <div className="relative grid size-28 place-items-center">
                {speech.listening && (
                  <>
                    <span aria-hidden="true" className="r-ring absolute inset-0 rounded-full bg-danger/30" />
                    <span aria-hidden="true" className="r-ring absolute inset-0 rounded-full bg-danger/25 [animation-delay:0.6s]" />
                  </>
                )}
                {!speech.listening && !speech.speaking && (
                  <span aria-hidden="true" className="r-ring absolute inset-2 rounded-full bg-brand/20 [animation-duration:2.6s]" />
                )}
                <button
                  type="button"
                  onClick={onMic}
                  disabled={speech.speaking || (!speech.supported && active)}
                  aria-label={micLabel}
                  className={`relative grid size-24 place-items-center rounded-full text-white shadow-lg ring-8 transition-all duration-300 disabled:opacity-70 ${
                    speech.listening ? 'scale-105 bg-danger ring-danger-soft' : 'r-breathe bg-brand ring-brand-soft hover:bg-brand-hover'
                  }`}
                >
                  {speech.speaking ? <Wave on className="h-9" /> : <MicIcon />}
                </button>
              </div>
              <span className="text-[16px] font-extrabold text-ink">{micLabel}</span>

              {!speech.supported && (
                <p className="text-center text-[14px] text-ink-2">
                  {hi ? 'इस ब्राउज़र में आवाज़ पहचान नहीं है। Chrome या Edge में खोलिए, या नीचे टाइप कीजिए।' : 'This browser has no speech recognition. Open in Chrome or Edge, or type below.'}
                </p>
              )}
              {micBlocked && (
                <p role="alert" className="text-center text-[14px] font-semibold text-danger-deep">
                  {hi ? 'माइक की अनुमति नहीं मिली। एड्रेस बार में माइक की अनुमति दीजिए, या नीचे टाइप कीजिए।' : 'Microphone permission was denied. Allow it from the address bar, or type below.'}
                </p>
              )}

              {active && (
                <div className="r-fade flex flex-wrap justify-center gap-2">
                  {chips.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => ask(c)}
                      disabled={speech.speaking}
                      className="min-h-10 rounded-full border border-brand-line bg-brand-soft px-3.5 text-[13.5px] font-bold text-brand transition hover:-translate-y-0.5 hover:bg-surface disabled:opacity-50"
                    >
                      “{c}”
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={submitTyped} className="flex w-full gap-2">
                <label htmlFor="typed" className="sr-only">
                  {hi ? 'बोल नहीं सकते? यहाँ लिखिए' : 'Can’t speak? Type here'}
                </label>
                <input
                  id="typed"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  disabled={!active}
                  placeholder={!active ? (hi ? 'पहले माइक दबाइए' : 'Press the mic first') : hi ? 'बोल नहीं सकते? यहाँ लिखिए' : 'Can’t speak? Type here'}
                  className="min-h-12 min-w-0 flex-1 rounded-full border border-line-2 bg-surface px-5 text-[15px] transition focus:border-brand disabled:bg-canvas-2"
                />
                <button
                  type="submit"
                  disabled={!active || !typed.trim()}
                  className="min-h-12 rounded-full bg-ink px-5 text-[15px] font-bold text-white transition hover:bg-brand disabled:opacity-40"
                >
                  {hi ? 'भेजें' : 'Send'}
                </button>
              </form>
            </div>
          </section>

          <aside className="flex flex-col gap-5">
            {offer ? (
              <TicketCard offer={offer} lang={lang} phase={phase} reference={reference} />
            ) : (
              <div className="r-rise rounded-[var(--radius-xl)] border border-line bg-surface p-5 shadow-sm [animation-delay:200ms]">
                <h2 className="text-[16px] font-extrabold text-ink">{hi ? 'कैसे बात करें' : 'How to talk to it'}</h2>
                <ul className="r-stagger mt-4 flex flex-col gap-3.5">
                  {howTo.map(([n, title, sub]) => (
                    <li key={n} className="flex gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-[14px] font-extrabold text-brand">{n}</span>
                      <div>
                        <div className="text-[15px] font-bold text-ink">{title}</div>
                        <div className="text-[13.5px] leading-snug text-ink-2">{sub}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <details className="r-rise group rounded-[var(--radius-xl)] border border-line bg-surface p-5 shadow-sm [animation-delay:260ms]">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-extrabold text-ink">
                {hi ? 'आज़माने के लिए डेमो पीएनआर' : 'Demo PNRs to try'}
                <span aria-hidden="true" className="text-[20px] text-brand transition-transform group-open:rotate-90">›</span>
              </summary>
              <ul className="mt-3 flex flex-col gap-2">
                {demoPnrs(Date.now()).map((d) => (
                  <li key={d.pnr} className="rounded-xl bg-canvas-2 px-3 py-2 text-[13px] text-ink-2">
                    <span className="tnum block text-[15px] font-extrabold tracking-wider text-ink">{d.pnr}</span>
                    {d.note}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12.5px] leading-snug text-ink-3">
                {hi ? 'सभी यात्री, पीएनआर और किराए काल्पनिक हैं। यह प्रोटोटाइप किसी रेलवे से जुड़ा नहीं है।' : 'All passengers, PNRs and fares are synthetic. This prototype is not affiliated with any railway.'}
              </p>
            </details>
          </aside>
        </div>
      </Container>
    </div>
  )
}

function TicketCard({ offer, lang, phase, reference }: { offer: Offer; lang: VoiceLang; phase: Phase; reference: string }) {
  const hi = lang === 'hi'
  const t = offer.ticket
  const train = findTrain(t.trainId)
  return (
    <div className="r-pop overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface shadow-md">
      <div className="bg-brand px-5 py-4 text-white">
        <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-white/75">PNR {t.pnr}</div>
        <div className="mt-1 text-[17px] font-extrabold leading-tight">{train ? `${train.number} ${train.name}` : t.trainId}</div>
        {train && (
          <div className="mt-2 flex items-center gap-2 text-[14px] font-semibold">
            <span>{station(train.fromCode).city}</span>
            <svg aria-hidden="true" viewBox="0 0 60 8" className="h-2 flex-1">
              <path d="M0 4h56" stroke="currentColor" strokeDasharray="3 3" opacity=".6" />
              <path d="M54 1l4 3-4 3" fill="none" stroke="currentColor" />
            </svg>
            <span>{station(train.toCode).city}</span>
          </div>
        )}
        <div className="mt-2 text-[13px] text-white/85">
          {hi ? 'कोच' : 'Coach'} {t.coach} · {hi ? 'बर्थ' : 'Berth'} {t.berth} · {t.klass} ·{' '}
          {t.quota === 'TATKAL' ? (hi ? 'तत्काल' : 'Tatkal') : hi ? 'जनरल' : 'General'}
        </div>
      </div>
      <div aria-hidden="true" className="r-perforate h-2 bg-line" />
      <div className="flex flex-col gap-2.5 p-5">
        <Row label={hi ? 'कैंसल करें तो' : 'If you cancel'} value={rupees(offer.cancelRefund)} muted />
        <Row label={hi ? 'नियम वाला रिफ़ंड' : 'Ordinary refund'} value={rupees(offer.ordinaryRefund)} />
        <Row label={hi ? 'पायलट बोनस' : 'Pilot bonus'} value={`+ ${rupees(offer.pilotBenefit)}`} accent />
        <div className="mt-1 flex items-baseline justify-between border-t border-dashed border-line-2 pt-3">
          <span className="text-[14px] font-bold text-ink">{hi ? 'लौटाने पर कुल' : 'You get back'}</span>
          <span className="tnum text-[26px] font-extrabold text-brand">{rupees(offer.total)}</span>
        </div>
        {phase === 'done' && (
          <div className="r-pop mt-1 flex items-center gap-2.5 rounded-xl bg-green-50 px-3.5 py-3 text-[14px] font-bold text-green-800">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            <span>
              {hi ? 'बर्थ लौटा दी गई · ' : 'Berth returned · '}
              <span className="tnum">{reference}</span>
            </span>
          </div>
        )}
        {phase === 'kept' && (
          <div className="r-pop mt-1 rounded-xl bg-canvas-2 px-3.5 py-3 text-[14px] font-bold text-ink-2">
            {hi ? 'टिकट आपके पास है, कुछ नहीं बदला।' : 'Ticket kept. Nothing changed.'}
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value, muted, accent }: { label: string; value: string; muted?: boolean; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between text-[14.5px]">
      <span className="text-ink-2">{label}</span>
      <span className={`tnum font-extrabold ${muted ? 'text-ink-3' : accent ? 'text-accent-deep' : 'text-ink'}`}>{value}</span>
    </div>
  )
}

/** Five bars that dance only while someone is talking. */
function Wave({ on, className = '' }: { on?: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 22 16" className={className} fill="currentColor">
      {[3, 7, 11, 15, 19].map((x, i) => (
        <rect
          key={x}
          x={x - 1.25}
          y={i % 2 ? 3 : 1}
          width="2.5"
          height={i % 2 ? 10 : 14}
          rx="1.25"
          className={on ? 'r-bar' : ''}
          style={{ transformBox: 'fill-box', transformOrigin: 'center', ...(on ? { animationDelay: `${i * 0.12}s` } : { transform: 'scaleY(.45)' }) }}
        />
      ))}
    </svg>
  )
}

function MicIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  )
}

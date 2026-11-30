import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLang } from '../lib/i18n'
import { Container } from '../components/ui'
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
    logEnd.current?.scrollIntoView({ block: 'nearest' })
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

  return (
    <Container size="narrow" className="py-6 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[22px] font-extrabold leading-tight text-ink sm:text-[26px]">
          {lang === 'hi' ? 'टिकट इस्तेमाल नहीं होगा? बोलकर बर्थ लौटाइए।' : "Can't use your ticket? Give the berth back by voice."}
        </h1>
        <div role="group" aria-label="Language" className="flex shrink-0 rounded-full border border-line-2 p-0.5 text-[14px] font-bold">
          {(['hi', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              disabled={speech.listening || speech.speaking}
              onClick={() => {
                speech.stop()
                setLang(l)
                go('idle')
                setLog([])
                setOffer(null)
              }}
              className={`min-h-11 rounded-full px-3.5 ${lang === l ? 'bg-brand text-white' : 'text-ink-2'}`}
            >
              {l === 'hi' ? 'हिंदी' : 'English'}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-2 text-[15px] text-ink-2">
        {lang === 'hi'
          ? 'कन्फ़र्म तत्काल टिकट कैंसल करने पर कुछ वापस नहीं मिलता। रीसीट से बर्थ लौटाइए, पैसा पाइए, और बर्थ वेटिंग वाले यात्री को मिलेगी।'
          : 'Cancelling a confirmed Tatkal ticket refunds nothing. With ReSeat you give the berth back, get paid, and it goes to the next waitlisted passenger.'}
      </p>

      {/* The conversation */}
      <div
        aria-live="polite"
        className="mt-6 flex min-h-[220px] flex-col gap-2.5 rounded-2xl border border-line bg-canvas-2 p-4"
      >
        {log.length === 0 && (
          <p className="m-auto max-w-[36ch] text-center text-[15px] text-ink-3">
            {lang === 'hi'
              ? 'माइक दबाइए और पीएनआर बोलिए। फिर जो चाहें पूछिए: “कितना पैसा मिलेगा?”, “ट्रेन कब है?”, “बर्थ किसको मिलेगी?”, “कब तक लौटा सकते हैं?”'
              : 'Press the mic and say your PNR. Then ask anything: “How much do I get?”, “When is my train?”, “Who gets the berth?”, “Until when can I return it?”'}
          </p>
        )}
        {log.map((line, i) => (
          <div
            key={i}
            className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15.5px] leading-snug ${
              line.who === 'app' ? 'self-start bg-surface text-ink shadow-sm' : 'self-end bg-brand text-white'
            }`}
          >
            {line.text}
          </div>
        ))}
        {speech.interim && (
          <div className="max-w-[88%] self-end rounded-2xl border border-dashed border-brand px-3.5 py-2.5 text-[15.5px] text-ink-2">
            {speech.interim}
          </div>
        )}
        <div ref={logEnd} />
      </div>

      {/* Mic */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onMic}
          disabled={speech.speaking || (!speech.supported && phase !== 'idle' && !finished)}
          aria-label={micLabel}
          className={`relative grid size-24 place-items-center rounded-full text-white shadow-lg transition ${
            speech.listening ? 'bg-red-600' : 'bg-brand'
          } disabled:opacity-60`}
        >
          {speech.listening && <span className="absolute inset-0 animate-ping rounded-full bg-red-600/40 motion-reduce:hidden" />}
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
        <span className="text-[16px] font-bold text-ink">{micLabel}</span>
        {!speech.supported && (
          <p className="text-center text-[14px] text-ink-2">
            {lang === 'hi'
              ? 'इस ब्राउज़र में आवाज़ पहचान नहीं है। Chrome या Edge में खोलिए, या नीचे टाइप कीजिए।'
              : 'This browser has no speech recognition. Open in Chrome or Edge, or type below.'}
          </p>
        )}
        {micBlocked && (
          <p role="alert" className="text-center text-[14px] font-semibold text-red-700">
            {lang === 'hi'
              ? 'माइक की अनुमति नहीं मिली। एड्रेस बार में माइक की अनुमति दीजिए, या नीचे टाइप कीजिए।'
              : 'Microphone permission was denied. Allow it from the address bar, or type below.'}
          </p>
        )}
      </div>

      {/* Result card */}
      {offer && (
        <div className="mt-6 rounded-2xl border border-line p-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <Figure label={lang === 'hi' ? 'कैंसल करें' : 'If you cancel'} value={rupees(offer.cancelRefund)} />
            <Figure label={lang === 'hi' ? 'नियम वाला रिफ़ंड' : 'Ordinary refund'} value={rupees(offer.ordinaryRefund)} />
            <Figure label={lang === 'hi' ? 'पायलट बोनस' : 'Pilot bonus'} value={rupees(offer.pilotBenefit)} />
          </div>
          <p className="mt-3 text-center text-[18px] font-extrabold text-ink">
            {lang === 'hi' ? 'बर्थ लौटाने पर कुल: ' : 'Total for giving it back: '}
            {rupees(offer.total)}
          </p>
          {phase === 'done' && (
            <p className="mt-2 text-center text-[15px] font-bold text-green-700">
              {lang === 'hi' ? 'बर्थ लौटा दी गई · रेफ़रेंस ' : 'Berth returned · reference '}
              <span className="tnum">{reference}</span>
            </p>
          )}
          {phase === 'kept' && (
            <p className="mt-2 text-center text-[15px] font-bold text-ink-2">
              {lang === 'hi' ? 'टिकट आपके पास है, कुछ नहीं बदला।' : 'Ticket kept. Nothing changed.'}
            </p>
          )}
        </div>
      )}

      {/* Typing fallback */}
      <form onSubmit={submitTyped} className="mt-6 flex gap-2">
        <label htmlFor="typed" className="sr-only">
          {lang === 'hi' ? 'बोल नहीं सकते? यहाँ लिखिए' : "Can't speak? Type here"}
        </label>
        <input
          id="typed"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          disabled={phase === 'idle' || finished}
          placeholder={
            phase === 'idle'
              ? lang === 'hi' ? 'पहले माइक दबाइए' : 'Press the mic first'
              : lang === 'hi' ? 'बोल नहीं सकते? यहाँ लिखिए' : "Can't speak? Type here"
          }
          className="min-h-12 flex-1 rounded-xl border border-line-2 px-3.5 text-[16px] disabled:bg-canvas-2"
        />
        <button
          type="submit"
          disabled={phase === 'idle' || finished}
          className="min-h-12 rounded-xl border border-line-2 px-4 text-[15px] font-bold text-ink disabled:opacity-50"
        >
          {lang === 'hi' ? 'भेजें' : 'Send'}
        </button>
      </form>

      {/* Demo PNRs, so anyone can try it */}
      <details className="mt-6 rounded-2xl border border-line p-4 text-[14px] text-ink-2">
        <summary className="cursor-pointer font-bold text-ink">
          {lang === 'hi' ? 'आज़माने के लिए डेमो पीएनआर' : 'Demo PNRs to try'}
        </summary>
        <ul className="mt-2 flex flex-col gap-1.5">
          {demoPnrs(Date.now()).map((d) => (
            <li key={d.pnr}>
              <span className="tnum font-bold text-ink">{d.pnr}</span> — {d.note}
            </li>
          ))}
        </ul>
        <p className="mt-2">
          {lang === 'hi'
            ? 'सभी यात्री, पीएनआर और किराए काल्पनिक हैं। यह प्रोटोटाइप किसी रेलवे से जुड़ा नहीं है।'
            : 'All passengers, PNRs and fares are synthetic. This prototype is not affiliated with any railway.'}
        </p>
      </details>
    </Container>
  )
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-canvas-2 px-2 py-2.5">
      <div className="text-[12px] font-bold uppercase tracking-wide text-ink-3">{label}</div>
      <div className="tnum text-[18px] font-extrabold text-ink">{value}</div>
    </div>
  )
}

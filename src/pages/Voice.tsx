import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLang } from '../lib/i18n'
import { DesignPicker, JourneyView, MessengerView, StageView, type Line, type Phase, type ViewProps } from './voiceViews'
import { lookupPnr, myTrips, releaseReference } from '../domain/tickets'
import { isEcho, askedQuestion, extractPnr, pickTrip, smallTalk, wantsLanguage, isAsking, wantsRepeat, yesNo } from '../voice/parse'
import { answer, askMore, chat, offerFor, say, SPEECH_LOCALE, type Offer, type VoiceLang } from '../voice/script'
import { useSpeech, type ListenError } from '../voice/useSpeech'

/**
 * The product: give back a train berth by talking.
 *
 * One conversation, three turns — PNR, the offer, haan/nahi — and nothing to
 * tap after the first press (the browser needs one tap before it may use the
 * microphone). Typing exists only as a fallback for browsers without speech
 * recognition and for people who cannot speak aloud where they are.
 */


const MAX_SILENT_RETRIES = 1

/** What the passenger "says" in demo mode: one natural call, start to finish. */
const DEMO_LINES = {
  hi: ['आप कौन हो?', 'मैं कल मुंबई नहीं जा पाऊँगा, कितना पैसा मिलेगा?', 'कब तक लौटा सकते हैं?', 'हाँ, बर्थ लौटा दो'],
  en: ['Who are you?', "I can't go to Mumbai tomorrow, how much will I get?", 'Until when can I return it?', 'Yes, give the berth back'],
}

export function Voice({ demo = false }: { demo?: boolean }) {
  // One language switch for the whole site (the header's). Hindi unless the visitor picked English.
  const { lang: uiLang, setLang: setUiLang } = useLang()
  const lang: VoiceLang = uiLang === 'hi' ? 'hi' : 'en'
  const langRef = useRef<VoiceLang>(lang)
  langRef.current = lang
  const setLang = (l: VoiceLang) => {
    langRef.current = l
    setUiLang(l)
  }
  const speech = useSpeech()
  const [phase, setPhase] = useState<Phase>('idle')
  const [log, setLog] = useState<Line[]>([])
  const [offer, setOffer] = useState<Offer | null>(null)
  const [reference, setReference] = useState('')
  const [typed, setTyped] = useState('')
  const [micProblem, setMicProblem] = useState<ListenError | null>(null)
  const lastSaid = useRef('')
  const silent = useRef(0)
  const missed = useRef(0)
  const sayTurn = useRef(0)
  const demoQueue = useRef<string[]>([])
  const alive = useRef(true)
  // Leaving the screen ends the call: no voice may keep talking from a page that is gone.
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      sayTurn.current += 1
      demoQueue.current = []
      window.speechSynthesis?.cancel()
    }
  }, [])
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

  async function appSays(text: string, thenListen: boolean, l: VoiceLang = langRef.current) {
    if (!alive.current) return
    lastSaid.current = text
    setLog((log) => [...log, { who: 'app', text }])
    const turn = ++sayTurn.current
    await speech.speak(text, SPEECH_LOCALE[l])
    // Interrupted (mic tapped, language switched): whoever interrupted owns the mic now.
    if (turn !== sayTurn.current) return
    if (demo) {
      // Demo: the passenger's next line appears as if spoken, so it runs with no microphone.
      const next = demoQueue.current.shift()
      if (thenListen && next) window.setTimeout(() => turn === sayTurn.current && void handle(next), 900)
      return
    }
    if (thenListen && speech.supported && !micProblem) void listenOnce()
  }

  async function listenOnce() {
    const lang = langRef.current
    try {
      const heard = await speech.listen(SPEECH_LOCALE[lang])
      // The mic caught ReSeat's own voice from the speaker: not the passenger. Keep listening.
      if (isEcho(heard, lastSaid.current)) return void listenOnce()
      silent.current = 0
      setMicProblem(null)
      void handle(heard)
    } catch (e) {
      const err = e as ListenError
      if (err === 'not-allowed' || err === 'no-mic' || err === 'service') {
        setMicProblem(err)
        return
      }
      // Silence: ask once or twice, then wait for a tap instead of nagging.
      if (err === 'no-speech' && silent.current < MAX_SILENT_RETRIES && phaseRef.current !== 'idle') {
        silent.current += 1
        void appSays(say.silence(lang), true)
      }
    }
  }

  /** Anything that is not a trip: answer it like a person, and never repeat the same line twice. */
  function offScript(text: string): string {
    const lang = langRef.current
    const talk = smallTalk(text)
    if (talk) return `${chat(lang, talk)} ${askMore(lang, false)}`
    if (isAsking(text)) return `${chat(lang, 'offTopic')} ${askMore(lang, false)}`
    missed.current += 1
    return missed.current % 2 ? say.didNotCatch(lang) : say.greet(lang, myTrips(Date.now()))
  }

  async function handle(text: string) {
    const lang = langRef.current
    setLog((l) => [...l, { who: 'you', text }])
    if (wantsRepeat(text)) return appSays(lastSaid.current, true)
    const asked = wantsLanguage(text)
    if (asked && asked !== langRef.current) {
      setLang(asked)
      return appSays(asked === 'hi' ? 'ठीक है, अब हिंदी में बात करते हैं। ' + askMore('hi', !!offerRef.current) : "Sure, let's talk in English. " + askMore('en', !!offerRef.current), true, asked)
    }

    if (phaseRef.current === 'askPnr') {
      const trip = pickTrip(text, myTrips(Date.now()))
      const pnr = trip?.pnr ?? extractPnr(text)
      const q = askedQuestion(text)
      if (!pnr && q) return appSays(`${answer(lang, q, null)} ${askMore(lang, false)}`, true)
      if (!pnr) return appSays(offScript(text), true)
      const found = lookupPnr(pnr, Date.now())
      if (!found.ok) return appSays(say.lookupFailed(lang, found.code), found.code !== 'TOO_LATE')
      const o = offerFor(found.ticket, Date.now())
      offerRef.current = o
      setOffer(o)
      go('confirm')
      // One sentence can carry everything ("Mumbai wali, kitna milega?"): answer the question too. Release still needs its own "haan".
      const extra = q && q !== 'refund' && q !== 'train' ? ` ${answer(lang, q, o)}` : ''
      return appSays(say.offer(lang, o) + extra, true)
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
      const talk = smallTalk(text)
      if (talk || isAsking(text)) return appSays(`${chat(lang, talk ?? 'offTopic')} ${askMore(lang, true)}`, true)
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
    missed.current = 0
    demoQueue.current = demo ? [...DEMO_LINES[langRef.current]] : []
    go('askPnr')
    void appSays(say.greet(lang, myTrips(Date.now())), true)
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
  const micLabel = demo
    ? phase === 'idle' || finished
      ? lang === 'hi' ? '▶ डेमो कॉल चलाएँ (माइक नहीं चाहिए)' : '▶ Play a demo call (no mic needed)'
      : speech.speaking ? (lang === 'hi' ? 'रीसीट बोल रहा है…' : 'ReSeat is speaking…') : lang === 'hi' ? 'यात्री बोल रहा है…' : 'Passenger is speaking…'
    : speech.listening
    ? lang === 'hi' ? 'सुन रहा हूँ…' : 'Listening…'
    : speech.speaking
      ? lang === 'hi' ? 'बोल रहा हूँ… बीच में बोलने के लिए दबाएँ' : 'Speaking… tap to interrupt'
      : phase === 'idle' || finished
        ? lang === 'hi' ? 'बोलकर शुरू करें' : 'Tap and speak'
        : lang === 'hi' ? 'बोलने के लिए दबाएँ' : 'Tap to speak'

  function onMic() {
    if (phase === 'idle' || finished) return start()
    if (demo) return
    if (speech.listening) return speech.stop()
    // Tapping while ReSeat talks interrupts it and listens straight away.
    sayTurn.current += 1
    speech.stop()
    setMicProblem(null)
    void listenOnce()
  }


  const hi = lang === 'hi'
  const active = phase === 'askPnr' || phase === 'confirm'
  const trips = myTrips(Date.now())
  const chips =
    phase === 'confirm'
      ? hi
        ? ['कितना पैसा मिलेगा?', 'ट्रेन कब है?', 'बर्थ किसको मिलेगी?', 'कब तक लौटा सकते हैं?']
        : ['How much do I get?', 'When is my train?', 'Who gets the berth?', 'Until when can I return it?']
      : hi
        ? ['मुंबई वाली टिकट', 'कोलकाता वाली', 'आप कौन हो?', 'रिफ़ंड ज़ीरो क्यों है?']
        : ['The Mumbai one', 'The Kolkata one', 'Who are you?', 'Why is the refund zero?']

  function ask(text: string) {
    if (!active) return
    speech.stop()
    void handle(text)
  }



  const [design, setDesign] = useState<'a' | 'b' | 'c'>(() => {
    try {
      const d = localStorage.getItem('reseat.voiceDesign')
      return d === 'b' || d === 'c' ? d : 'a'
    } catch {
      return 'a'
    }
  })
  function pickDesign(d: 'a' | 'b' | 'c') {
    setDesign(d)
    try {
      localStorage.setItem('reseat.voiceDesign', d)
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  }

  const v: ViewProps = {
    lang, phase, log, interim: speech.interim, listening: speech.listening, speaking: speech.speaking,
    supported: speech.supported, micProblem, micLabel, onMic, chips, ask, typed, setTyped, submitTyped,
    offer, reference, trips, logEnd,
  }
  const View = design === 'b' ? MessengerView : design === 'c' ? JourneyView : StageView
  return (
    <>
      <View {...v} />
      <div aria-hidden="true" className="h-20" />
      <DesignPicker value={design} onChange={pickDesign} />
    </>
  )
}

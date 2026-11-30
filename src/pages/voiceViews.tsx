import { useEffect, useState, type FormEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { findTrain, station } from '../domain/catalog'
import { rupees } from '../domain/pricing'
import type { BookedTicket } from '../domain/types'
import type { Offer, VoiceLang } from '../voice/script'

/**
 * Three looks for the same conversation. The page owns every bit of logic and
 * hands each view the same props, so switching design can never change what
 * ReSeat says or does.
 */

export type Phase = 'idle' | 'askPnr' | 'confirm' | 'done' | 'kept'
export type Line = { who: 'app' | 'you'; text: string }

export interface ViewProps {
  lang: VoiceLang
  phase: Phase
  log: Line[]
  interim: string
  listening: boolean
  speaking: boolean
  supported: boolean
  micProblem: 'no-speech' | 'not-allowed' | 'no-mic' | 'service' | 'unsupported' | 'other' | null
  micLabel: string
  onMic: () => void
  chips: string[]
  ask: (text: string) => void
  typed: string
  setTyped: (s: string) => void
  submitTyped: (e: FormEvent) => void
  offer: Offer | null
  reference: string
  trips: BookedTicket[]
  logEnd: RefObject<HTMLDivElement | null>
}

const HI_CITY: Record<string, string> = { Delhi: 'दिल्ली', Mumbai: 'मुंबई', Kolkata: 'कोलकाता', Bengaluru: 'बेंगलुरु', Chennai: 'चेन्नई' }
const cityOf = (code: string, hi: boolean) => {
  const c = station(code).city
  return hi ? (HI_CITY[c] ?? c) : c
}
const active = (p: Phase) => p === 'askPnr' || p === 'confirm'
const lastApp = (log: Line[]) => [...log].reverse().find((l) => l.who === 'app')?.text

/* ---------------------------------------------------------------- shared bits */

export function Wave({ on, className = '', bars = 5 }: { on?: boolean; className?: string; bars?: number }) {
  const xs = Array.from({ length: bars }, (_, i) => 3 + i * 4)
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${bars * 4 + 2} 16`} className={className} fill="currentColor">
      {xs.map((x, i) => (
        <rect
          key={x}
          x={x - 1.25}
          y={i % 2 ? 3 : 1}
          width="2.5"
          height={i % 2 ? 10 : 14}
          rx="1.25"
          className={on ? 'r-bar' : ''}
          style={{ transformBox: 'fill-box', transformOrigin: 'center', ...(on ? { animationDelay: `${(i % 5) * 0.12}s` } : { transform: 'scaleY(.4)' }) }}
        />
      ))}
    </svg>
  )
}

function MicIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  )
}

function TypeBox({ v, dark }: { v: ViewProps; dark?: boolean }) {
  const hi = v.lang === 'hi'
  const on = active(v.phase)
  return (
    <form onSubmit={v.submitTyped} className="flex w-full gap-2">
      <label htmlFor="typed" className="sr-only">{hi ? 'बोल नहीं सकते? यहाँ लिखिए' : 'Can’t speak? Type here'}</label>
      <input
        id="typed"
        value={v.typed}
        onChange={(e) => v.setTyped(e.target.value)}
        disabled={!on}
        placeholder={!on ? (hi ? 'पहले माइक दबाइए' : 'Press the mic first') : hi ? 'बोल नहीं सकते? यहाँ लिखिए' : 'Can’t speak? Type here'}
        className={`min-h-11 min-w-0 flex-1 rounded-full px-5 text-[14.5px] outline-none transition ${
          dark ? 'border border-white/15 bg-white/10 text-white placeholder:text-white/45 focus:border-white/40' : 'border border-line-2 bg-surface focus:border-brand disabled:bg-canvas-2'
        }`}
      />
      <button
        type="submit"
        disabled={!on || !v.typed.trim()}
        className={`min-h-11 rounded-full px-5 text-[14px] font-bold transition disabled:opacity-40 ${dark ? 'bg-white text-brand-deep' : 'bg-ink text-white hover:bg-brand'}`}
      >
        {hi ? 'भेजें' : 'Send'}
      </button>
    </form>
  )
}

function Chips({ v, dark }: { v: ViewProps; dark?: boolean }) {
  if (!active(v.phase)) return null
  return (
    <div className="r-fade flex flex-wrap justify-center gap-2">
      {v.chips.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => v.ask(c)}
          disabled={v.speaking}
          className={`min-h-9 rounded-full px-3.5 text-[13px] font-bold transition hover:-translate-y-0.5 disabled:opacity-50 ${
            dark ? 'border border-white/20 bg-white/10 text-white hover:bg-white/20' : 'border border-brand-line bg-brand-soft text-brand hover:bg-surface'
          }`}
        >
          “{c}”
        </button>
      ))}
    </div>
  )
}

const isEdge = typeof navigator !== 'undefined' && navigator.userAgent.includes('Edg/')

const MIC_HELP: Record<string, [string, string]> = {
  'not-allowed': ['माइक की अनुमति नहीं मिली। एड्रेस बार में ताले वाले निशान से माइक की अनुमति दीजिए, फिर माइक दबाइए।', 'Microphone permission was denied. Allow it from the lock icon in the address bar, then press the mic.'],
  'no-mic': ['कोई माइक नहीं मिला। माइक या हेडफ़ोन लगाइए, फिर माइक दबाइए।', 'No microphone found. Plug in a mic or headset, then press the mic.'],
  service: ['यह ब्राउज़र अभी आवाज़ नहीं पहचान पा रहा। Google Chrome में खोलिए, या नीचे टाइप कीजिए।', 'This browser’s speech service isn’t responding. Open in Google Chrome, or type below.'],
}

function Notices({ v, dark }: { v: ViewProps; dark?: boolean }) {
  const hi = v.lang === 'hi'
  return (
    <>
      {!v.supported && (
        <p className={`text-center text-[13.5px] ${dark ? 'text-white/70' : 'text-ink-2'}`}>
          {hi ? 'इस ब्राउज़र में आवाज़ पहचान नहीं है। Chrome या Edge में खोलिए, या नीचे टाइप कीजिए।' : 'This browser has no speech recognition. Open in Chrome or Edge, or type below.'}
        </p>
      )}
      {v.micProblem && v.micProblem in MIC_HELP && (
        <p role="alert" className={`text-center text-[13.5px] font-semibold ${dark ? 'text-red-200' : 'text-danger-deep'}`}>
          {MIC_HELP[v.micProblem][hi ? 0 : 1]}
        </p>
      )}
      {isEdge && (
        <p className={`text-center text-[12.5px] ${dark ? 'text-white/60' : 'text-ink-3'}`}>
          {hi ? 'हिंदी आवाज़ पहचान Google Chrome में सबसे अच्छी चलती है।' : 'Hindi recognition works best in Google Chrome.'}
        </p>
      )}
    </>
  )
}

function Money({ v, dark }: { v: ViewProps; dark?: boolean }) {
  const o = v.offer
  if (!o) return null
  const hi = v.lang === 'hi'
  const sub = dark ? 'text-white/60' : 'text-ink-3'
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      {[
        [hi ? 'कैंसल पर' : 'If cancelled', rupees(o.cancelRefund), false],
        [hi ? 'बोनस' : 'Bonus', `+${rupees(o.pilotBenefit)}`, false],
        [hi ? 'लौटाने पर' : 'If returned', rupees(o.total), true],
      ].map(([label, val, strong]) => (
        <div key={String(label)} className={`rounded-2xl px-2 py-3 ${dark ? 'bg-white/8' : strong ? 'bg-brand-soft' : 'bg-canvas-2'}`}>
          <div className={`text-[11.5px] font-bold uppercase tracking-wide ${sub}`}>{label}</div>
          <div className={`tnum mt-0.5 font-extrabold ${strong ? (dark ? 'text-[22px] text-accent' : 'text-[22px] text-brand') : dark ? 'text-[16px] text-white' : 'text-[16px] text-ink'}`}>{val}</div>
        </div>
      ))}
    </div>
  )
}

/** A few seconds of unmistakable "done" over the whole screen; tap to close. */
function DoneBurst({ v }: { v: ViewProps }) {
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setOpen(false), 4500)
    return () => window.clearTimeout(t)
  }, [])
  if (!open) return null
  const hi = v.lang === 'hi'
  // Portal: the ticket card animates with a transform, which would trap a fixed overlay inside it.
  return createPortal(
    <div role="status" onClick={() => setOpen(false)} className="r-fade fixed inset-0 z-50 grid cursor-pointer place-items-center bg-ink/60 px-4 backdrop-blur-sm">
      <div className="r-pop flex w-full max-w-[360px] flex-col items-center gap-3 rounded-3xl bg-white px-6 py-8 text-center shadow-2xl">
        <div className="relative grid size-24 place-items-center">
          <span aria-hidden="true" className="done-ring absolute inset-0 rounded-full bg-green-500/30" />
          <span className="relative grid size-24 place-items-center rounded-full bg-green-600">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-12" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path className="done-check" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
        </div>
        <p className="text-[22px] font-extrabold text-green-800">{hi ? 'बर्थ लौटा दी गई!' : 'Berth returned!'}</p>
        {v.offer && <p className="text-[30px] font-extrabold text-ink tnum">₹{Math.round(v.offer.total).toLocaleString('en-IN')}</p>}
        <p className="text-[14px] font-semibold text-ink-2">{hi ? 'आपके खाते में आएँगे · ' : 'coming to your account · '}<span className="tnum">{v.reference}</span></p>
      </div>
    </div>,
    document.body,
  )
}

function Outcome({ v }: { v: ViewProps }) {
  const hi = v.lang === 'hi'
  if (v.phase === 'done')
    return (
      <div className="r-pop flex items-center justify-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-[14px] font-bold text-green-800">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        {hi ? 'बर्थ लौटा दी गई · ' : 'Berth returned · '}
        <span className="tnum">{v.reference}</span>
        <DoneBurst v={v} />
      </div>
    )
  if (v.phase === 'kept')
    return <div className="r-pop rounded-2xl bg-canvas-2 px-4 py-3 text-center text-[14px] font-bold text-ink-2">{hi ? 'टिकट आपके पास है, कुछ नहीं बदला।' : 'Ticket kept. Nothing changed.'}</div>
  return null
}

/* Trips view: ticket cards on the left, the call on the right. */
export function JourneyView(v: ViewProps) {
  const hi = v.lang === 'hi'
  const selected = v.offer?.ticket.pnr
  return (
    <section className="relative overflow-hidden bg-canvas">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-accent-soft via-sky-soft/50 to-transparent" />
      <div className="relative mx-auto max-w-[1040px] px-4 py-8 sm:py-12">
        <div className="r-rise flex flex-col items-center gap-3 text-center">
          <h1 className="display mt-2 text-[30px] sm:text-[48px]">
            {hi ? 'कौन सी यात्रा' : 'Which trip'} <span className="text-brand">{hi ? 'नहीं हो पाएगी?' : 'can’t you make?'}</span>
          </h1>
          <p className="max-w-[540px] text-[16px] text-ink-2">{hi ? 'पीएनआर याद रखने की ज़रूरत नहीं। बस शहर का नाम बोलिए, जैसे “मुंबई वाली”।' : 'No PNR to remember. Just say the city, like “the Mumbai one”.'}</p>
        </div>

        {/* Trips */}
        <ul className="r-stagger mt-8 grid gap-4 sm:grid-cols-3">
          {v.trips.filter((t) => t.bookingStatus === 'CONFIRMED').map((t) => {
            const train = findTrain(t.trainId)
            const isSel = selected === t.pnr
            const wl = t.bookingStatus !== 'CONFIRMED'
            return (
              <li key={t.pnr} className={`relative overflow-hidden rounded-[24px] border bg-surface transition-all duration-500 ${isSel ? '-translate-y-1 border-brand shadow-lg ring-4 ring-brand-soft' : 'border-line shadow-sm'} ${wl ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between px-5 pt-5">
                  <div>
                    <div className="text-[11.5px] font-bold uppercase tracking-wide text-ink-3">{train?.number} · {train?.name}</div>
                    <div className="mt-1 text-[22px] font-extrabold leading-tight text-ink">{train && cityOf(train.toCode, hi)}</div>
                    <div className="text-[13px] text-ink-2">{hi ? 'से' : 'from'} {train && cityOf(train.fromCode, hi)}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${wl ? 'bg-canvas-2 text-ink-3' : t.quota === 'TATKAL' ? 'bg-accent-soft text-accent-deep' : 'bg-brand-soft text-brand'}`}>
                    {wl ? (hi ? 'वेटिंग' : 'WAITLIST') : t.quota === 'TATKAL' ? (hi ? 'तत्काल' : 'TATKAL') : hi ? 'कन्फ़र्म' : 'CONFIRMED'}
                  </span>
                </div>
                <div aria-hidden="true" className="r-perforate mx-0 mt-4 h-2 bg-line" />
                <div className="flex items-center justify-between px-5 py-3.5 text-[13px] text-ink-2">
                  <span>{wl ? '—' : `${t.coach} · ${t.berth}`} · {t.klass}</span>
                  {isSel ? <Wave on={v.speaking} className="h-4 text-brand" /> : <span className="font-bold text-ink-3">“{train && cityOf(train.toCode, hi)}”</span>}
                </div>
                {isSel && <div className="border-t border-line p-4"><Money v={v} /><div className="mt-3"><Outcome v={v} /></div></div>}
              </li>
            )
          })}
        </ul>

        {/* Console */}
        <div className="r-rise mt-8 rounded-[28px] bg-ink p-4 text-white shadow-lg sm:p-5 [animation-delay:200ms]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={v.onMic}
              disabled={!v.supported && active(v.phase)}
              aria-label={v.micLabel}
              className={`relative grid size-16 shrink-0 place-items-center rounded-full transition sm:size-20 ${v.listening ? 'bg-danger' : 'r-breathe bg-brand'}`}
            >
              {v.listening && <span aria-hidden="true" className="r-ring absolute inset-0 rounded-full bg-danger/40" />}
              {v.speaking ? <Wave on className="h-7" /> : <MicIcon size={30} />}
            </button>
            <div aria-live="polite" className="min-w-0 flex-1">
              <div className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-accent">{v.micLabel}</div>
              <p key={v.interim || lastApp(v.log)} className="r-fade mt-1 line-clamp-3 text-[15px] leading-snug text-white/90 sm:text-[16.5px]">
                {v.interim || lastApp(v.log) || (hi ? 'माइक दबाइए, रीसीट आपसे हिंदी में बात करेगा।' : 'Press the mic; ReSeat will talk you through it.')}
              </p>
            </div>
            <Wave on={v.listening || v.speaking} bars={9} className="hidden h-10 w-24 text-sky sm:block" />
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <Chips v={v} dark />
            <Notices v={v} dark />
            <TypeBox v={v} dark />
          </div>
          <div ref={v.logEnd} />
        </div>

        {v.log.length > 0 && (
          <ol className="mt-6 flex flex-col gap-2 border-l-2 border-line pl-5">
            {v.log.map((l, i) => (
              <li key={i} className={`r-rise text-[14px] leading-relaxed ${l.who === 'you' ? 'font-bold text-brand' : 'text-ink-2'}`}>
                <span className="mr-2 text-[11px] font-extrabold uppercase tracking-wide text-ink-4">{l.who === 'you' ? (hi ? 'आप' : 'You') : 'ReSeat'}</span>
                {l.text}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}


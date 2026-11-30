import type { FormEvent, ReactNode, RefObject } from 'react'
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
  micBlocked: boolean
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
  switchLang: (l: VoiceLang) => void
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

function LangSwitch({ v, dark }: { v: ViewProps; dark?: boolean }) {
  return (
    <div role="group" aria-label="Language" className={`flex rounded-full p-1 text-[13.5px] font-bold ${dark ? 'bg-white/10' : 'border border-line-2 bg-surface shadow-xs'}`}>
      {(['hi', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={v.lang === l}
          disabled={v.listening || v.speaking}
          onClick={() => v.switchLang(l)}
          className={`min-h-9 rounded-full px-4 transition-colors ${
            v.lang === l ? (dark ? 'bg-white text-brand-deep' : 'bg-brand text-white') : dark ? 'text-white/70 hover:text-white' : 'text-ink-2 hover:text-ink'
          }`}
        >
          {l === 'hi' ? 'हिंदी' : 'English'}
        </button>
      ))}
    </div>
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

function Notices({ v, dark }: { v: ViewProps; dark?: boolean }) {
  const hi = v.lang === 'hi'
  return (
    <>
      {!v.supported && (
        <p className={`text-center text-[13.5px] ${dark ? 'text-white/70' : 'text-ink-2'}`}>
          {hi ? 'इस ब्राउज़र में आवाज़ पहचान नहीं है। Chrome या Edge में खोलिए, या नीचे टाइप कीजिए।' : 'This browser has no speech recognition. Open in Chrome or Edge, or type below.'}
        </p>
      )}
      {v.micBlocked && (
        <p role="alert" className={`text-center text-[13.5px] font-semibold ${dark ? 'text-red-200' : 'text-danger-deep'}`}>
          {hi ? 'माइक की अनुमति नहीं मिली। एड्रेस बार से अनुमति दीजिए, या टाइप कीजिए।' : 'Microphone permission was denied. Allow it from the address bar, or type.'}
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

function Outcome({ v }: { v: ViewProps }) {
  const hi = v.lang === 'hi'
  if (v.phase === 'done')
    return (
      <div className="r-pop flex items-center justify-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-[14px] font-bold text-green-800">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        {hi ? 'बर्थ लौटा दी गई · ' : 'Berth returned · '}
        <span className="tnum">{v.reference}</span>
      </div>
    )
  if (v.phase === 'kept')
    return <div className="r-pop rounded-2xl bg-canvas-2 px-4 py-3 text-center text-[14px] font-bold text-ink-2">{hi ? 'टिकट आपके पास है, कुछ नहीं बदला।' : 'Ticket kept. Nothing changed.'}</div>
  return null
}

/* ================================================================ A · STAGE */
/** Immersive: deep-blue stage, one glowing orb, ReSeat's words as big subtitles. */
export function StageView(v: ViewProps) {
  const hi = v.lang === 'hi'
  const caption = v.interim || lastApp(v.log)
  const train = v.offer && findTrain(v.offer.ticket.trainId)
  return (
    <section className="relative overflow-hidden bg-brand-deep text-white">
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -left-40 -top-40 size-[520px] rounded-full bg-brand/40 blur-3xl" />
      <div aria-hidden="true" className="r-drift pointer-events-none absolute -bottom-48 -right-40 size-[520px] rounded-full bg-sky/30 blur-3xl [animation-delay:-9s]" />
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]">
        <defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.5" fill="#fff" /></pattern></defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>

      <div className="relative mx-auto flex min-h-[calc(100svh-73px)] max-w-[880px] flex-col items-center px-4 py-8 sm:py-10">
        <div className="flex w-full items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.12em] text-white/70">
            <Wave on className="h-3.5 text-accent" /> {hi ? 'रीसीट से बात कीजिए' : 'Talk to ReSeat'}
          </span>
          <LangSwitch v={v} dark />
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-7 py-8 text-center">
          {/* Orb */}
          <div className="relative grid size-56 place-items-center sm:size-64">
            <span aria-hidden="true" className={`absolute inset-0 rounded-full bg-gradient-to-br from-sky to-brand opacity-30 blur-2xl ${v.listening || v.speaking ? 'r-pulse' : ''}`} />
            {(v.listening || v.speaking) && (
              <>
                <span aria-hidden="true" className={`r-ring absolute inset-6 rounded-full border-2 ${v.listening ? 'border-red-300' : 'border-sky'}`} />
                <span aria-hidden="true" className={`r-ring absolute inset-6 rounded-full border-2 [animation-delay:0.6s] ${v.listening ? 'border-red-300' : 'border-sky'}`} />
              </>
            )}
            <svg aria-hidden="true" viewBox="0 0 200 200" className="r-wheel absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] opacity-60 [animation-duration:24s]">
              <circle cx="100" cy="100" r="96" fill="none" stroke="url(#orbline)" strokeWidth="1.5" strokeDasharray="2 7" />
              <defs><linearGradient id="orbline"><stop offset="0" stopColor="#9bdce9" /><stop offset="1" stopColor="#fccc0c" /></linearGradient></defs>
            </svg>
            <button
              type="button"
              onClick={v.onMic}
              disabled={v.speaking || (!v.supported && active(v.phase))}
              aria-label={v.micLabel}
              className={`relative grid size-36 place-items-center rounded-full shadow-[0_20px_60px_-10px_rgba(12,96,252,0.8)] transition-all duration-500 sm:size-40 ${
                v.listening ? 'scale-105 bg-gradient-to-br from-red-400 to-danger' : 'r-breathe bg-gradient-to-br from-sky via-brand to-brand-deep'
              }`}
            >
              <span aria-hidden="true" className="absolute inset-2 rounded-full bg-gradient-to-b from-white/35 to-transparent" />
              {v.speaking || v.listening ? <Wave on bars={7} className="relative h-12" /> : <MicIcon size={44} />}
            </button>
          </div>

          <div className="text-[13px] font-bold uppercase tracking-[0.14em] text-accent">{v.micLabel}</div>

          <p aria-live="polite" key={caption} className="r-rise min-h-[3.2em] max-w-[680px] text-balance text-[20px] font-semibold leading-snug sm:text-[26px]">
            {caption ?? (hi ? 'माइक दबाइए, और बताइए कौन सी यात्रा नहीं कर पाएँगे।' : 'Press the orb and tell me which trip you can’t make.')}
          </p>

          <Chips v={v} dark />
          <Notices v={v} dark />
        </div>

        {v.offer && (
          <div className="r-pop w-full max-w-[620px] rounded-[28px] border border-white/15 bg-white/[0.07] p-5 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between text-[14px]">
              <span className="font-extrabold">{train ? `${train.number} ${train.name}` : ''}</span>
              <span className="text-white/70">
                {train && `${cityOf(train.fromCode, hi)} → ${cityOf(train.toCode, hi)}`} · {v.offer.ticket.coach}/{v.offer.ticket.berth}
              </span>
            </div>
            <Money v={v} dark />
            <div className="mt-3"><Outcome v={v} /></div>
          </div>
        )}

        <div className="mt-6 w-full max-w-[620px]"><TypeBox v={v} dark /></div>

        <details className="mt-4 w-full max-w-[620px] text-[14px] text-white/80">
          <summary className="cursor-pointer text-center font-bold text-white/70">{hi ? 'पूरी बातचीत देखें' : 'Show full conversation'}</summary>
          <div className="r-scroll mt-3 flex max-h-72 flex-col gap-2 overflow-y-auto rounded-2xl bg-black/20 p-4">
            {v.log.map((l, i) => (
              <p key={i} className={l.who === 'you' ? 'self-end rounded-xl bg-brand px-3 py-1.5 text-white' : 'self-start text-white/85'}>{l.text}</p>
            ))}
            <div ref={v.logEnd} />
          </div>
        </details>
      </div>
    </section>
  )
}

/* ============================================================= B · MESSENGER */
/** A phone conversation: one centred column, ticket arrives as a message, mic docked at the bottom. */
export function MessengerView(v: ViewProps) {
  const hi = v.lang === 'hi'
  const train = v.offer && findTrain(v.offer.ticket.trainId)
  return (
    <section className="relative bg-canvas-2">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-sky-soft to-transparent" />
      <div className="relative mx-auto flex max-w-[560px] flex-col px-4 py-6 sm:py-10">
        <div className="r-rise overflow-hidden rounded-[32px] border border-line bg-surface shadow-lg">
          {/* App bar */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-brand to-brand-hover px-5 py-4 text-white">
            <span className="relative">
              <img src="./art/logo-mark.png" alt="" className="size-11 rounded-2xl bg-white p-1" />
              <span className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-brand ${v.listening ? 'bg-red-400' : 'bg-green-400'}`} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[16px] font-extrabold">ReSeat</div>
              <div className="text-[12.5px] text-white/80">{v.listening ? (hi ? 'सुन रहा है…' : 'listening…') : v.speaking ? (hi ? 'बोल रहा है…' : 'speaking…') : hi ? 'ऑनलाइन · हिंदी और English' : 'online · Hindi & English'}</div>
            </div>
            <LangSwitch v={v} dark />
          </div>

          {/* Thread */}
          <div aria-live="polite" className="r-scroll flex h-[min(56svh,520px)] flex-col gap-2.5 overflow-y-auto bg-[radial-gradient(circle_at_1px_1px,var(--color-line)_1px,transparent_0)] bg-[size:18px_18px] px-4 py-5">
            {v.log.length === 0 && (
              <div className="r-fade m-auto flex flex-col items-center gap-3 text-center">
                <img src="./art/door-speak.png" alt="" className="r-float size-20" />
                <p className="max-w-[30ch] text-[15px] text-ink-2">{hi ? 'नीचे माइक दबाइए और बोलिए, जैसे आप किसी से फ़ोन पर बात करते हैं।' : 'Press the mic and speak, the way you would on a phone call.'}</p>
              </div>
            )}
            {v.log.map((l, i) =>
              l.who === 'app' ? (
                <div key={i} className="r-rise max-w-[86%] self-start rounded-[20px] rounded-tl-md bg-surface px-4 py-2.5 text-[15px] leading-relaxed text-ink shadow-sm ring-1 ring-line">{l.text}</div>
              ) : (
                <div key={i} className="r-rise flex max-w-[80%] items-center gap-2 self-end rounded-[20px] rounded-tr-md bg-brand px-4 py-2.5 text-[15px] leading-relaxed text-white shadow-sm">
                  <Wave className="h-3 shrink-0 text-white/70" />
                  {l.text}
                </div>
              ),
            )}
            {v.offer && (
              <div className="r-pop my-1 w-[88%] self-start overflow-hidden rounded-[22px] bg-surface shadow-md ring-1 ring-line">
                <div className="flex items-center justify-between bg-brand-soft px-4 py-3">
                  <div>
                    <div className="text-[11.5px] font-bold uppercase tracking-wide text-brand">{train ? `${train.number} · ${train.name}` : ''}</div>
                    <div className="text-[17px] font-extrabold text-ink">{train && `${cityOf(train.fromCode, hi)} → ${cityOf(train.toCode, hi)}`}</div>
                  </div>
                  <div className="text-right text-[12.5px] font-bold text-ink-2">{v.offer.ticket.coach} · {v.offer.ticket.berth}</div>
                </div>
                <div className="p-3"><Money v={v} /></div>
                <div className="px-3 pb-3"><Outcome v={v} /></div>
              </div>
            )}
            {v.interim && <div className="max-w-[80%] self-end rounded-[20px] border border-dashed border-brand bg-brand-soft px-4 py-2.5 text-[15px] italic text-brand-deep">{v.interim}</div>}
            <div ref={v.logEnd} />
          </div>

          {/* Dock */}
          <div className="flex flex-col gap-3 border-t border-line bg-surface px-4 pb-4 pt-3">
            <Chips v={v} />
            <Notices v={v} />
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1"><TypeBox v={v} /></div>
              <button
                type="button"
                onClick={v.onMic}
                disabled={v.speaking || (!v.supported && active(v.phase))}
                aria-label={v.micLabel}
                className={`relative grid size-14 shrink-0 place-items-center rounded-full text-white shadow-md transition ${v.listening ? 'bg-danger' : 'bg-brand hover:bg-brand-hover'}`}
              >
                {v.listening && <span aria-hidden="true" className="r-ring absolute inset-0 rounded-full bg-danger/40" />}
                {v.speaking ? <Wave on className="h-6" /> : <MicIcon size={26} />}
              </button>
            </div>
            <div className="text-center text-[12.5px] font-bold text-ink-3">{v.micLabel}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================================= C · JOURNEY */
/** Your trips first: three tickets on the table, a voice console underneath. */
export function JourneyView(v: ViewProps) {
  const hi = v.lang === 'hi'
  const selected = v.offer?.ticket.pnr
  return (
    <section className="relative overflow-hidden bg-canvas">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-accent-soft via-sky-soft/50 to-transparent" />
      <div className="relative mx-auto max-w-[1040px] px-4 py-8 sm:py-12">
        <div className="r-rise flex flex-col items-center gap-3 text-center">
          <LangSwitch v={v} />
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
              disabled={v.speaking || (!v.supported && active(v.phase))}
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

export function DesignPicker({ value, onChange }: { value: string; onChange: (d: 'a' | 'b' | 'c') => void }): ReactNode {
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface/95 p-1 text-[13px] font-bold shadow-lg backdrop-blur">
      <span className="hidden px-2 text-ink-3 sm:inline">Design</span>
      {(
        [
          ['a', 'A · Stage'],
          ['b', 'B · Chat'],
          ['c', 'C · Trips'],
        ] as const
      ).map(([k, label]) => (
        <button key={k} type="button" onClick={() => onChange(k)} className={`min-h-9 whitespace-nowrap rounded-full px-3 ${value === k ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Speech in and speech out, using only what the browser ships.
 *
 * No API key, no server, no cost per minute: the app starts with
 * `docker compose up` and talks immediately. Chrome and Edge send audio to their
 * own recogniser; Firefox has no SpeechRecognition, so the screen falls back to
 * typing. A hosted Indian-language provider (Bhashini, Sarvam) can replace
 * `listen` later without touching the conversation logic.
 */

type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function makeRecognition(): Recognition | null {
  const w = window as unknown as Record<string, unknown>
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => Recognition) | undefined
  return Ctor ? new Ctor() : null
}

/** How long to wait for someone to start talking, and how much quiet means they've finished. */
const WAIT_FOR_SPEECH = 8000
const END_SILENCE = 3000

export type ListenError = 'no-speech' | 'not-allowed' | 'no-mic' | 'service' | 'unsupported' | 'other'

export function useSpeech() {
  const [supported] = useState(() => typeof window !== 'undefined' && makeRecognition() !== null)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [interim, setInterim] = useState('')
  const active = useRef<Recognition | null>(null)
  const speakToken = useRef(0)

  const stop = useCallback(() => {
    speakToken.current += 1
    active.current?.abort()
    active.current = null
    window.speechSynthesis?.cancel()
    setListening(false)
    setSpeaking(false)
  }, [])

  useEffect(() => stop, [stop])

  /**
   * Resolves with what was said, or rejects with a ListenError.
   *
   * Waits up to WAIT_FOR_SPEECH for the person to start, then ends after
   * END_SILENCE of quiet, so a short pause mid-sentence doesn't cut them off.
   */
  const listen = useCallback((lang: string) => {
    return new Promise<string>((resolve, reject) => {
      const rec = makeRecognition()
      if (!rec) return reject('unsupported' satisfies ListenError)
      active.current?.abort()
      active.current = rec
      rec.lang = lang
      rec.interimResults = true
      rec.continuous = true
      rec.maxAlternatives = 1
      let finalText = ''
      let live = ''
      let failed: ListenError | null = null
      let endTimer = 0
      // Our timers decide when the turn is over; Chrome (always on Android) ends a session after each phrase.
      let done = false
      const finish = (how: 'stop' | 'abort') => { done = true; rec[how]() }
      const startTimer = window.setTimeout(() => finish('abort'), WAIT_FOR_SPEECH)
      rec.onresult = (e) => {
        window.clearTimeout(startTimer)
        live = ''
        for (let i = e.resultIndex; i < e.results.length; i += 1) {
          const r = e.results[i]
          if (r.isFinal) finalText += r[0].transcript + ' '
          else live += r[0].transcript
        }
        setInterim(finalText + live)
        window.clearTimeout(endTimer)
        endTimer = window.setTimeout(() => finish('stop'), END_SILENCE)
      }
      rec.onerror = (e) => {
        const map: Record<string, ListenError> = {
          'no-speech': 'no-speech',
          aborted: 'no-speech',
          'not-allowed': 'not-allowed',
          'audio-capture': 'no-mic',
          // The browser's own recogniser is unreachable or refuses this language (common in Edge).
          network: 'service',
          'service-not-allowed': 'service',
          'language-not-supported': 'service',
        }
        failed = map[e.error] ?? 'other'
      }
      rec.onend = () => {
        if (!done && !failed && active.current === rec && (finalText + live).trim()) {
          // Mid-turn: keep listening and keep what was heard so far.
          finalText += live
          live = ''
          try { return rec.start() } catch { /* fall through and finish */ }
        }
        window.clearTimeout(startTimer)
        window.clearTimeout(endTimer)
        setListening(false)
        setInterim('')
        const stale = active.current !== rec
        if (!stale) active.current = null
        const heard = (finalText + live).trim()
        if (heard) resolve(heard)
        else reject(stale ? 'other' : (failed ?? ('no-speech' satisfies ListenError)))
      }
      setListening(true)
      rec.start()
    })
  }, [])

  /**
   * Speak and wait until the voice has really stopped. Never rejects.
   *
   * Sentence by sentence: Chrome silently drops long utterances part-way, and a
   * timer guessing the end used to open the mic while ReSeat was still talking,
   * so it heard itself.
   */
  const speak = useCallback((text: string, lang: string) => {
    return new Promise<void>((resolve) => {
      const synth = window.speechSynthesis
      if (!synth) return resolve()
      synth.cancel()
      const token = ++speakToken.current
      // Prefer an installed voice: Chrome's online ones fall back to English when the network drops.
      const pickVoice = () => {
        const all = synth.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
        return all.find((v) => v.localService) ?? all.find((v) => v.lang.replace('_', '-') === lang) ?? all[0]
      }
      const parts = text.split(/(?<=[।.?!])\s+/).filter(Boolean)
      setSpeaking(true)
      const finish = () => {
        if (speakToken.current === token) setSpeaking(false)
        // A short beat so the speaker's tail isn't picked up by the mic.
        window.setTimeout(resolve, 250)
      }
      const next = (i: number) => {
        if (speakToken.current !== token) return finish()
        if (i >= parts.length) return finish()
        const u = new SpeechSynthesisUtterance(parts[i])
        u.lang = lang
        const voice = pickVoice()
        if (voice) u.voice = voice
        u.rate = 1
        let moved = false
        const go = () => {
          if (moved) return
          moved = true
          window.clearInterval(poll)
          next(i + 1)
        }
        u.onend = go
        u.onerror = go
        // Backstop for engines that never fire onend: wait until it is actually silent.
        const poll = window.setInterval(() => {
          if (!synth.speaking && !synth.pending) go()
        }, 400)
        synth.speak(u)
      }
      // Chrome drops an utterance queued right after cancel(), and the voice list loads late.
      const begin = () => window.setTimeout(() => next(0), 120)
      if (synth.getVoices().length) begin()
      else {
        let started = false
        const once = () => { if (!started) { started = true; begin() } }
        synth.addEventListener('voiceschanged', once, { once: true })
        window.setTimeout(once, 800)
      }
    })
  }, [])

  return { supported, listening, speaking, interim, listen, speak, stop }
}

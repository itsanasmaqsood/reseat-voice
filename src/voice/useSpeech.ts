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

export type ListenError = 'no-speech' | 'not-allowed' | 'no-mic' | 'service' | 'unsupported' | 'other'

export function useSpeech() {
  const [supported] = useState(() => typeof window !== 'undefined' && makeRecognition() !== null)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [interim, setInterim] = useState('')
  const active = useRef<Recognition | null>(null)

  const stop = useCallback(() => {
    active.current?.abort()
    active.current = null
    window.speechSynthesis?.cancel()
    setListening(false)
    setSpeaking(false)
  }, [])

  useEffect(() => stop, [stop])

  /** Resolves with the final transcript, or rejects with a ListenError. */
  const listen = useCallback((lang: string) => {
    return new Promise<string>((resolve, reject) => {
      const rec = makeRecognition()
      if (!rec) return reject('unsupported' satisfies ListenError)
      active.current?.abort()
      active.current = rec
      rec.lang = lang
      rec.interimResults = true
      rec.continuous = false
      rec.maxAlternatives = 1
      let finalText = ''
      let failed: ListenError | null = null
      rec.onresult = (e) => {
        let live = ''
        for (let i = e.resultIndex; i < e.results.length; i += 1) {
          const r = e.results[i]
          if (r.isFinal) finalText += r[0].transcript
          else live += r[0].transcript
        }
        setInterim(finalText + live)
      }
      rec.onerror = (e) => {
        const map: Record<string, ListenError> = {
          'no-speech': 'no-speech',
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
        setListening(false)
        setInterim('')
        if (active.current === rec) active.current = null
        if (finalText.trim()) resolve(finalText.trim())
        else reject(failed ?? ('no-speech' satisfies ListenError))
      }
      setListening(true)
      rec.start()
    })
  }, [])

  /** Speak and wait for it to finish. Never rejects: silence is not an error. */
  const speak = useCallback((text: string, lang: string) => {
    return new Promise<void>((resolve) => {
      const synth = window.speechSynthesis
      if (!synth) return resolve()
      synth.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = lang
      const voices = synth.getVoices()
      const voice =
        voices.find((v) => v.lang.replace('_', '-') === lang) ?? voices.find((v) => v.lang.startsWith(lang.slice(0, 2)))
      if (voice) u.voice = voice
      u.rate = 0.95
      // Some browsers never fire onend for long text; do not hang the conversation.
      const guard = window.setTimeout(done, 1500 + text.length * 90)
      function done() {
        window.clearTimeout(guard)
        setSpeaking(false)
        resolve()
      }
      u.onend = done
      u.onerror = done
      setSpeaking(true)
      synth.speak(u)
    })
  }, [])

  return { supported, listening, speaking, interim, listen, speak, stop }
}

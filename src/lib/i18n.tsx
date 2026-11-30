import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { HI } from './hi'
import { setDateLocale } from '../domain/time'

/**
 * Two languages, keyed by the English string itself.
 *
 * The usual approach is an abstract key per string — `nav.find`, `release.cta`
 * — and it is the right call for a product with a translation team. Here it
 * would mean a second file to consult before you can read any screen, and a
 * silent blank where a key was mistyped. Keying on the English means a screen
 * still reads as prose in the source, and an untranslated string degrades to
 * correct English rather than to nothing.
 *
 * The honest cost: change the English and the Hindi silently stops matching.
 * `npm run check:hi` reports which entries no longer have a caller.
 */

export type Lang = 'en' | 'hi'

const KEY = 'reseat.lang'

/**
 * Anything a component might render.
 *
 * Shared components take `label`, `title` and friends as ReactNode, so the
 * translator has to accept a node and hand back anything that is not a plain
 * string untouched. A number, an element or undefined passes straight through
 * — only strings are ever looked up.
 */
type Translatable = ReactNode

const LangContext = createContext<{
  lang: Lang
  setLang: (l: Lang) => void
  t: <T extends Translatable>(s: T) => T
}>({ lang: 'en', setLang: () => {}, t: (s) => s })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      // Hindi unless the visitor chose English: the people this is for read Hindi first.
      const stored = localStorage.getItem(KEY) === 'en' ? 'en' : 'hi'
      // Synchronously, not in the effect below: the effect runs after the
      // first paint, so a Hindi page would render its dates in English once
      // and never re-render to correct them.
      setDateLocale(stored === 'hi' ? 'hi-IN' : 'en-IN')
      return stored
    } catch {
      return 'hi'
    }
  })

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* a private window is not a reason to refuse the switch */
    }
  }, [])

  // Screen readers and browser autotranslate both key off this, and Devanagari
  // needs it for correct line breaking.
  useEffect(() => {
    document.documentElement.lang = lang
    setDateLocale(lang === 'hi' ? 'hi-IN' : 'en-IN')
  }, [lang])

  const t = useCallback(
    <T extends Translatable>(s: T): T =>
      lang === 'hi' && typeof s === 'string' ? ((HI[s] ?? s) as T) : s,
    [lang],
  )

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

/** The common case: you only want the translator. */
export function useT() {
  return useContext(LangContext).t
}

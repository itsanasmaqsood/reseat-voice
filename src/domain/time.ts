/** Time formatting, in one place, so no two screens disagree about a clock. */

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

/**
 * Chart preparation.
 *
 * Indian Railways prepares the reservation chart roughly four hours before
 * departure, and once it is prepared the passenger list for that train is
 * fixed. Every transfer in this product is a change to that list, so every
 * transfer has to be finished before the chart is drawn — both the listing and
 * the taking. This is not a policy we are proposing; it is the operational wall
 * the proposal has to live inside, and pretending it is not there would be the
 * single easiest thing for a railwayman to pull the idea apart on.
 */
export const CHART_PREPARATION = 4 * HOUR

/**
 * The locale the date formatters render in.
 *
 * These functions are called from domain code and from components alike, so
 * threading a language argument through every call site would touch a great
 * deal for very little. A module-level setting, written once when the language
 * changes, keeps 8 सितंबर from coming out as 8 Sept on an otherwise Hindi
 * screen. Both locales use the same numerals and the same 24-hour clock.
 */
let locale: 'en-IN' | 'hi-IN' = 'en-IN'

export function setDateLocale(next: 'en-IN' | 'hi-IN') {
  locale = next
}

export function startOfDay(ms: number): number {
  const d = new Date(ms)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** 24-hour clock. Unambiguous for a 60-year-old reading a departure board. */
export function clockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

/** "Wed, 26 Aug" */
export function shortDate(ms: number): string {
  return new Date(ms).toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

/** "26 August 2026" */
export function longDate(ms: number): string {
  return new Date(ms).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** "Today" / "Tomorrow" / "Wed, 28 Aug" — whichever a person would actually say. */
export function relativeDay(ms: number, now: number = Date.now()): string {
  const days = Math.round((startOfDay(ms) - startOfDay(now)) / DAY)
  // Looked up rather than returned raw, so the Hindi screen says आज.
  if (days === 0) return locale === 'hi-IN' ? 'आज' : 'Today'
  if (days === 1) return locale === 'hi-IN' ? 'कल' : 'Tomorrow'
  if (days === -1) return locale === 'hi-IN' ? 'बीता कल' : 'Yesterday'
  return shortDate(ms)
}

/** "16h 10m" — journey length. */
export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

/** "3h 12m left" style countdown. Returns null once the train has gone. */
export function countdown(msRemaining: number): string | null {
  if (msRemaining <= 0) return null
  const totalMin = Math.floor(msRemaining / MINUTE)
  const d = Math.floor(totalMin / 1440)
  if (d >= 1) {
    const h = Math.floor((totalMin % 1440) / 60)
    return h > 0 ? `${d}d ${h}h` : `${d}d`
  }
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${m}m`
  return `${h}h ${String(m).padStart(2, '0')}m`
}

/** How many days a departure crosses, for the "+1" on an overnight arrival. */
export function dayOffset(fromMs: number, toMs: number): number {
  return Math.round((startOfDay(toMs) - startOfDay(fromMs)) / DAY)
}

/** yyyy-mm-dd, for <input type="date">. */
export function dateInputValue(ms: number): string {
  const d = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function dateFromInputValue(value: string): number {
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return startOfDay(Date.now())
  return new Date(y, m - 1, d, 0, 0, 0, 0).getTime()
}

/**
 * A short m:ss clock, for spans measured in minutes rather than hours.
 *
 * `countdown` above is built for a departure days away and says "2d 4h". A
 * five-minute seat hold needs the seconds visible, because the whole point of
 * showing it is that the reader can watch it run down.
 */
export function mmss(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const sec = total % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

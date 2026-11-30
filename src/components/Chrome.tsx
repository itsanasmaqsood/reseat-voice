import { useEffect, useState } from 'react'
import { Link, useRouter } from '../lib/router'
import { useApp, clearStoredState } from '../state/AppState'
import { Button, ButtonLink, Container, cx } from './ui'
import { Close, Menu, User } from './icons'
import { useLang, useT } from '../lib/i18n'

/**
 * Header, footer, and the disclosure that has to appear on every screen.
 *
 * Navigation is six items and stops there. Anything a passenger needs less than
 * once per journey lives in the footer, not the header.
 */

/**
 * The three things a visitor can do, and nothing else.
 *
 * My trips and Help came out of here deliberately. Neither is a way *into* the
 * product — you reach My trips because you just did something, and Help because
 * something went wrong — and both were competing with the two doors that are
 * the whole point of the page. They stay one click away: My trips in the
 * profile menu and in the footer, Help in the footer.
 */
/**
 * Two languages, one switch.
 *
 * Placed in the header rather than buried in the profile menu because a
 * passenger who cannot read the page cannot find a menu that is only labelled
 * in English. The control says अ / A in both scripts for the same reason.
 */
function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <div
      role="group"
      aria-label="Language / भाषा"
      className="flex items-center rounded-full border border-line p-0.5"
    >
      {([
        ['en', 'A', 'English'],
        ['hi', 'अ', 'हिन्दी'],
      ] as const).map(([code, glyph, name]) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          aria-label={name}
          title={name}
          className={cx(
            'min-w-[34px] rounded-full px-2.5 py-1 text-[14px] font-bold transition-colors',
            lang === code
              ? 'bg-brand text-white'
              : 'text-ink-3 hover:bg-canvas-2 hover:text-ink',
          )}
        >
          {glyph}
        </button>
      ))}
    </div>
  )
}

const NAV = [
  { to: '/', label: 'Speak' },
  { to: '/how', label: 'How it works' },
  { to: '/about', label: 'About' },
  { to: '/release', label: 'Hand back a seat' },
]

/** Everything reachable from the footer, including what the header no longer shows. */
const FOOTER_NAV = [...NAV, { to: '/trips', label: 'My trips' }]

/**
 * The lockup: the mark, then the name set two-tone the way the identity does it
 * — "Re" in ink, "Seat" in brand blue. Splitting the word is what ties the
 * wordmark to the mark without needing a second image beside it.
 *
 * The mark is the supplied asset rather than a drawn glyph, so the header and
 * the app icon can never drift apart.
 */
export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const t = useT()
  const px = size === 'sm' ? 26 : 30
  return (
    <span className="flex items-center gap-2.5">
      <img
        src="/art/logo-mark.png"
        alt=""
        aria-hidden="true"
        width={px}
        height={px}
        className="shrink-0 rounded-[26%]"
        style={{ width: px, height: px }}
      />
      <span
        className={cx(
          'display leading-none tracking-[-0.015em] text-ink',
          size === 'sm' ? 'text-[22px]' : 'text-[26px]',
        )}
      >
        Re<span className="text-brand">{t('Seat')}</span>
      </span>
    </span>
  )
}

export function Header() {
  const { path } = useRouter()
  const { state, dispatch } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const t = useT()
  const [shownPath, setShownPath] = useState(path)

  // A route change always closes whatever was open over the page. Done during
  // render so the new page never paints for a frame behind an open menu.
  if (shownPath !== path) {
    setShownPath(path)
    setMenuOpen(false)
    setProfileOpen(false)
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const tripCount = state.releases.length + state.bookings.length

  const isActive = (to: string) => path === to || path.startsWith(`${to}/`)

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
        <Container>
          <div className="flex h-[72px] items-center justify-between gap-6">
            <Link to="/" className="no-underline" aria-label={t('ReSeat home')}>
              <Wordmark />
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cx(
                    'rounded-sm px-3 py-2 text-[14.5px] font-semibold no-underline transition-colors',
                    isActive(item.to)
                      ? 'text-brand'
                      : 'text-ink-2 hover:bg-canvas-2 hover:text-ink',
                  )}
                  aria-current={isActive(item.to) ? 'page' : undefined}
                >
                  {t(item.label)}
                  {item.to === '/trips' && tripCount > 0 ? (
                    <span className="tnum ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {tripCount}
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <LangToggle />
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex h-11 items-center gap-2 rounded-md border border-line-2 bg-surface px-3 text-[14px] font-semibold text-ink transition-colors hover:bg-canvas-2"
                >
                  <User size={17} className="text-ink-3" />
                  {t('Demo user')}
                </button>
                {profileOpen ? (
                  <div
                    role="menu"
                    className="r-pop absolute right-0 top-[52px] w-64 rounded-lg border border-line bg-surface p-2 shadow-lg"
                  >
                    <p className="px-3 py-2 text-[13px] leading-snug text-ink-3">
                      You are signed in as a demo user. No account exists and nothing is stored
                      outside this browser.
                    </p>
                    <Link
                      to="/trips"
                      role="menuitem"
                      className="block rounded-sm px-3 py-2.5 text-[14.5px] font-semibold text-ink no-underline hover:bg-canvas-2"
                    >
                      {t('My trips')}
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        clearStoredState()
                        dispatch({ type: 'RESET' })
                        setProfileOpen(false)
                      }}
                      className="block w-full rounded-sm px-3 py-2.5 text-left text-[14.5px] font-semibold text-ink-2 hover:bg-canvas-2 hover:text-ink"
                    >
                      {t('Reset demo data')}
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="hidden lg:block">
                <ButtonLink to="/release" size="sm">
                  {t('Hand back a seat')}
                </ButtonLink>
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-md border border-line-2 bg-surface text-ink lg:hidden"
                aria-label={t('Open menu')}
                aria-expanded={menuOpen}
              >
                <Menu size={22} />
              </button>
            </div>
          </div>
        </Container>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-canvas lg:hidden">
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5">
            <Wordmark />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-line-2 bg-surface text-ink"
              aria-label={t('Close menu')}
            >
              <Close size={22} />
            </button>
          </div>
          {/* The phone menu keeps all of them: it is the only navigation a
              phone has, so nothing can be left to a footer nobody scrolls to. */}
          <nav className="r-stagger flex flex-1 flex-col gap-1 overflow-y-auto p-5" aria-label="Main">
            {[...FOOTER_NAV, { to: '/help', label: 'Help' }].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cx(
                  'flex items-center justify-between rounded-md px-4 py-4 text-[19px] font-bold no-underline',
                  isActive(item.to) ? 'bg-brand-soft text-brand-deep' : 'text-ink',
                )}
              >
                {item.label}
                {item.to === '/trips' && tripCount > 0 ? (
                  <span className="tnum rounded-full bg-brand px-2 py-0.5 text-[13px] font-bold text-white">
                    {tripCount}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>
          <div className="shrink-0 border-t border-line p-5">
            <Button
              variant="ghost"
              full
              onClick={() => {
                clearStoredState()
                dispatch({ type: 'RESET' })
                setMenuOpen(false)
              }}
            >
              {t('Reset demo data')}
            </Button>
          </div>
        </div>
      ) : null}
    </>
  )
}

export function Footer() {
  const t = useT()
  return (
    <footer className="mt-auto border-t border-line bg-canvas-2">
      <Container>
        <div className="flex flex-col gap-10 py-12 sm:py-14">
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <div className="max-w-[34ch]">
              <Wordmark size="sm" />
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
                {t('A seat someone can no longer use, found by someone who needs it.')}
              </p>
            </div>
            <nav aria-label="Footer" className="flex gap-12">
              <div className="flex flex-col gap-2.5">
                <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-ink-3">
                  {t('Product')}
                </p>
                {FOOTER_NAV.map((i) => (
                  <Link
                    key={i.to}
                    to={i.to}
                    className="inline-flex min-h-[24px] items-center text-[14.5px] font-semibold text-ink-2 no-underline hover:text-ink"
                  >
                    {t(i.label)}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-2.5">
                <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-ink-3">
                  {t('About')}
                </p>
                <Link
                  to="/help"
                  className="inline-flex min-h-[24px] items-center text-[14.5px] font-semibold text-ink-2 no-underline hover:text-ink"
                >
                  {t('Help & FAQ')}
                </Link>
                <Link
                  to="/disclosure"
                  className="inline-flex min-h-[24px] items-center text-[14.5px] font-semibold text-ink-2 no-underline hover:text-ink"
                >
                  {t('What is real')}
                </Link>
              </div>
            </nav>
          </div>

          <p className="border-t border-line pt-6 text-[12.5px] leading-relaxed text-ink-3">
            {t('ReSeat is an independent product prototype built for a design exercise. It is not affiliated with, endorsed by, or connected to Indian Railways, IRCTC, or any government body. Every passenger, PNR, berth, identity document, fare and payment shown is synthetic. Nothing here books, cancels, or alters a real ticket.')}
          </p>
        </div>
      </Container>
    </footer>
  )
}

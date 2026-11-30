import { ButtonLink, Card, Container, PageTitle, SectionHeading } from '../components/ui'
import { useT } from '../lib/i18n'
import { ArtTile } from '../components/ArtTile'
import { Shield } from '../components/icons'
import { ArrowRight, Check, Close } from '../components/icons'

/**
 * The separation the whole product depends on: what is taken from published
 * policy, and what this prototype invented.
 *
 * It is a page rather than a footnote because a product that shows people money
 * figures has to be unambiguous about which of them are real.
 */

const REAL = [
  'The refund figures. Cancellation slabs and the Tatkal nil-refund rule are taken from the Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015 and IRCTC’s published rules, and are computed live against each ticket’s departure time.',
  'Train numbers and names. Public timetable information.',
  'The constraint that a PNR is never handed between passengers, which is why the railway alters the booking rather than either passenger transferring anything.',
]

const SIMULATED = [
  'Every passenger, PNR, berth, identity document, contact number and payment. All invented.',
  'All fares, including the standard fares shown in search results. Illustrative, not tariffs.',
  'The reallocation pricing, the handling charge and the cap. Proposals from this prototype, not railway policy.',
  'Performance-linked refunds. Not permitted under current rules; this is an argument for changing them.',
  'Seat availability, waitlist positions and released inventory.',
  'One berth going to one person. The check is real, but it runs in a single browser: state is held in local storage and shared between tabs by the storage event. It is not a shared database and has not been tested across devices.',
  'Identity verification and payment. Both are screens, not integrations.',
  'The watcher queue. Ordering, notification, anti-bot measures and fraud controls are the hard part and are not built here.',
]

export function Disclosure() {
  const t = useT()
  return (
    <Container className="py-10 sm:py-14">
      <div className="r-rise flex flex-col gap-12">
        <PageTitle
          eyebrow={t('Disclosure')}
          title={t('What is real, and what is faked')}
          lead={t('ReSeat shows people money. That obliges it to be exact about which numbers come from published policy and which it made up.')}
        />

        <Card padding="lg" tone="danger">
          <h2 className="text-[17px] font-bold text-danger-deep">{t('Not an official service')}</h2>
          <p className="mt-2.5 text-[15.5px] leading-relaxed text-ink-2">
            {t('ReSeat is an independent product prototype built for a design exercise. It is not affiliated with, endorsed by, or connected to Indian Railways, IRCTC, or any government body. It holds no connection to any reservation system. Nothing on this site can book, cancel, or alter a real ticket, and no logo or branding here indicates any official association.')}
          </p>
        </Card>

        <section className="flex flex-col gap-5">
          {/* Solid versus dashed, side by side — the whole distinction this
              page spends four sections making, stated once in shapes. */}
          <ArtTile
            src="./art/how-real-vs-simulated.png"
            icon={<Shield size={40} />}
            tone="sky"
            size="wide"
            className="border border-line bg-surface"
          />
          <SectionHeading eyebrow={t('Verifiable')} title={t('Taken from published sources')} />
          <Card padding="lg">
            <ul className="flex flex-col gap-4">
              {REAL.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <Check size={15} />
                  </span>
                  <span className="text-[15px] leading-relaxed text-ink-2">{t(item)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-ink-3">
              <p className="font-semibold text-ink-2">{t('Sources')}</p>
              <ul className="mt-1.5 flex flex-col gap-1">
                <li>
                  Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015
                </li>
                <li>
                  IRCTC published cancellation and refund rules —{' '}
                  <a
                    href="https://contents.irctc.co.in/en/CancellationRulesforIRCTCTrain.pdf"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-semibold text-brand underline underline-offset-2"
                  >
                    contents.irctc.co.in
                  </a>
                </li>
              </ul>
            </div>
          </Card>
        </section>

        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow={t('Invented')} title={t('Simulated for this prototype')} />
          <Card padding="lg">
            <ul className="flex flex-col gap-4">
              {SIMULATED.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-canvas-2 text-ink-3">
                    <Close size={14} />
                  </span>
                  <span className="text-[15px] leading-relaxed text-ink-2">{t(item)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow={t('Your data')} title={t('Nothing leaves this browser')} />
          <Card padding="lg">
            <p className="text-[15.5px] leading-relaxed text-ink-2">
              {t('There is no server and no account. Whatever you enter is held in this browser’s local storage so your trips survive a refresh, and it is cleared by the “Reset demo data” control in the menu. No analytics, no tracking, no third-party requests other than the web font.')}
            </p>
          </Card>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/how" variant="secondary" size="lg" full>
            {t('How it works')}
          </ButtonLink>
          <ButtonLink to="/" size="lg" full>
            {t('Back to home')}
            <ArrowRight size={19} />
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}

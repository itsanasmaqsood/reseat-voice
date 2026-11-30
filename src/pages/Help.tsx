import { demoPnrs } from '../domain/tickets'
import { useT } from '../lib/i18n'
import { useNow } from '../state/AppState'
import { demoRoutes, station } from '../domain/catalog'
import {
  ButtonLink,
  Card,
  Container,
  PageTitle,
  SectionHeading,
} from '../components/ui'
import { ArrowRight } from '../components/icons'

/**
 * Help, written for someone using the prototype rather than someone using a
 * railway. The most useful thing this page can do is hand over the demo data,
 * so nobody gets stuck on a screen that needs input they cannot invent.
 */

const FAQ = [
  {
    q: 'Can I choose who gets my ticket?',
    a: 'No, and that is the point. You never learn who takes it. IRCTC changes the passenger details on your ticket to whoever asks for that train first, against their own ID. Nothing passes from you to them, and you cannot hand it to a particular person.',
  },
  {
    q: 'Does the other passenger get my PNR?',
    a: 'They travel on the same booking, but it is no longer yours: IRCTC replaces the passenger details with theirs, verified against their ID, and refunds your fare. From that moment the ticket is theirs and you have no claim on it.',
  },
  {
    q: 'Can I set my own price?',
    a: 'No. IRCTC sets the transfer fee and caps it above the standard fare. Passengers cannot bid or negotiate, and none of that fee comes to you — you are refunded your fare, no more.',
  },
  {
    q: 'What if nobody takes my seat?',
    a: 'Nothing happens to your ticket. It was never altered, so you can still travel on it, or cancel it under the normal rules. Offering it costs you nothing and risks nothing.',
  },
  {
    q: 'When do I get paid?',
    a: 'The moment IRCTC changes the name on the ticket. Until then nothing has moved — you still hold a valid ticket, and the status screen shows what you will be refunded when it goes.',
  },
  {
    q: 'Can I take my seat back off the list?',
    a: 'Only until the railway acknowledges the request. Up to that moment nothing has happened to your ticket and you can pull the request. After the acknowledgement the berth has left you, and it does not come back if nobody takes it.',
  },
  {
    q: 'Why can’t I book an ordinary ticket here?',
    a: 'This product only handles seats being handed over. Regular availability is shown on the results screen for context, but booking it is the regular system’s job.',
  },
  {
    q: 'Is any of this real?',
    a: 'No. ReSeat is a product prototype. It is not affiliated with Indian Railways or IRCTC, holds no connection to any reservation system, and cannot affect a real booking.',
  },
]

export function Help() {
  const t = useT()
  const now = useNow(60_000)

  return (
    <Container className="py-10 sm:py-14">
      <div className="r-rise flex flex-col gap-12">
        <PageTitle
          eyebrow={t('Help')}
          title={t('Questions and demo data')}
          lead={t('Everything you need to get through both journeys, and honest answers to the things people ask first.')}
        />

        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow={t('Getting started')} title={t('Demo bookings you can use')} />
          <Card padding="lg">
            <p className="text-[15px] leading-relaxed text-ink-2">
              {t('The release flow asks for a PNR. These four are the only ones this prototype knows, and each behaves differently on purpose.')}
            </p>
            <ul className="mt-4 flex flex-col divide-y divide-line">
              {demoPnrs(now).map((d) => (
                <li key={d.pnr} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
                  <span className="tnum text-[16px] font-bold tracking-[0.06em]">{d.pnr}</span>
                  <span className="text-[14px] text-ink-2">
                    {t(d.name)} — <span className="text-ink-3">{t(d.note)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-4 text-[13.5px] leading-relaxed text-ink-3">
              {t('Any other 10-digit number returns a “not found” message, and anything shorter is rejected as malformed. Both are deliberate — the error states are part of what is being demonstrated.')}
            </p>
          </Card>

          <Card padding="lg">
            <h3 className="text-[16px] font-bold">{t('Routes with demo trains')}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
              {t('Searching anything else returns an empty state, which is also intentional.')}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {demoRoutes().map((r) => (
                <li
                  key={`${r.fromCode}-${r.toCode}`}
                  className="rounded-full border border-line bg-canvas-2 px-3.5 py-1.5 text-[13.5px] font-semibold text-ink-2"
                >
                  {t(station(r.fromCode).city)} → {t(station(r.toCode).city)}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* Two columns from lg. A list of short answers in a 640px strip on a
            1900px monitor is half a screen of content and half a screen of
            nothing, and it doubles how far you scroll to read the same text. */}
        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow={t('Questions')} title={t('Frequently asked')} />
          <div className="lg:columns-2 lg:gap-x-12">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group border-b border-line break-inside-avoid [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16.5px] font-bold leading-snug hover:text-brand">
                  {t(item.q)}
                  <span
                    aria-hidden="true"
                    className="relative h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-45"
                  >
                    <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 rounded-full bg-current" />
                    <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 rounded-full bg-current" />
                  </span>
                </summary>
                <p className="pb-5 pr-10 text-[15px] leading-relaxed text-ink-2">{t(item.a)}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/how" variant="secondary" size="lg" full>
            {t('How it works')}
          </ButtonLink>
          <ButtonLink to="/release" size="lg" full>
            {t('Hand back a seat')}
            <ArrowRight size={19} />
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}

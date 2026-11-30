import type { ReactNode } from 'react'
import { useT } from '../lib/i18n'
import { Link } from '../lib/router'
import { Badge, ButtonLink, Container, SectionHeading, cx } from '../components/ui'
import { ArtTile } from '../components/ArtTile'
import { HeroScene } from '../components/HeroScene'
import { VoiceStory } from '../components/VoiceStory'
import { ArrowDown, ArrowRight, Repeat, Seat, Shield, Ticket, Wallet } from '../components/icons'

/**
 * The landing page.
 *
 * One job before anything else: make a first-time visitor pick the right one of
 * two doors without reading a paragraph.
 *
 * Deliberately carries no rupee figures. Specific amounts on a marketing page
 * are invented numbers presented as facts; the real ones live inside the flows,
 * where they belong to an actual booking and are computed rather than written.
 *
 * Every picture is an <ArtTile> — a real 3D render when one exists in
 * public/art/, a tinted icon until then. Prompts are in ASSETS.md.
 */

export function Landing() {
  return (
    <>
      <Hero />
      <VoiceStory />
      <HowItWorks />
      <WhyItWorks />
      <SystemProof />
      <Trust />
      <Faq />
      <ClosingCta />
    </>
  )
}

/* ========================================================================== */

/**
 * The first screen: one stage, one message, two doors.
 *
 * The scene is the background rather than an object beside the text, so the
 * page opens as a place instead of a layout. Content sits in the upper two
 * thirds where the sky has cleared to white and dark text is unambiguous; the
 * landscape and the train stay below it.
 */
/** One sentence, so it can be translated as one sentence rather than in halves. */
const HERO_LINE =
  'Hand it back instead of cancelling. Someone who needs that train gets it, and your full fare comes back.'

function Hero() {
  const t = useT()
  return (
    <section className="relative flex min-h-[calc(100svh-73px)] flex-col overflow-hidden">
      <HeroScene />

      <Container className="relative flex flex-1 items-center">
        <div
          className="r-rise mx-auto flex w-full max-w-[760px] flex-col items-center gap-3.5 pt-3 text-center sm:gap-6 sm:pt-8"
          /* Height-relative, not a percentage: percentage padding resolves
             against WIDTH, which on a wide screen adds hundreds of stray
             pixels and stretches the hero. This reserves room for the
             landscape instead — and on a phone it is what guarantees the train
             is on screen when the page opens, rather than one scroll below it. */
          style={{ paddingBottom: 'clamp(120px, 20vh, 200px)' }}
        >
          <Badge tone="neutral">{t('Independent policy prototype')}</Badge>
          {/* Smaller on a phone than the desktop scale would suggest. The hero
              has to hold a headline, a sentence, two doors AND the landscape
              inside one screen, and the headline is the only one of the four
              that can give up height without losing anything. */}
          {/* The question in ink, the promise in brand blue. Both clear the
              contrast bar comfortably — 17.6:1 and 5.1:1 on the sky — which the
              yellow this replaced did not, at 1.5:1. */}
          <h1 className="display text-[29px] leading-[1.08] sm:text-[52px] lg:text-[62px]">
            <span className="text-ink">{t('Can’t travel?')}</span>{' '}
            <span className="text-brand">{t('Get your full fare back.')}</span>
          </h1>
          {/* Two lines at every width. The third line was doing no work that
              the first two did not already do. */}
          <p className="max-w-[440px] text-[14.5px] leading-relaxed text-ink-2 sm:max-w-[640px] sm:text-[18.5px]">
            {t(HERO_LINE)}
          </p>
          <DoorChoice />
          <Link to="/demo" className="text-[14.5px] font-bold text-brand no-underline hover:underline">
            ▶ {t('Watch a demo call, no mic needed')}
          </Link>
        </div>
      </Container>
    </section>
  )
}

function DoorChoice() {
  const t = useT()
  return (
    <div className="r-rise grid w-full max-w-[740px] gap-2.5 sm:grid-cols-2 sm:gap-3.5">
      {/* Voice first: the main way in, above the typed flows. */}
      <div className="sm:col-span-2">
        <Door
          to="/speak"
          tone="brand"
          art="./art/door-speak.png"
          icon={<Ticket size={22} />}
          situation={t('Just name your trip · Hindi or English')}
          action={t('Give back my berth by voice')}
        />
      </div>
      <Door
        to="/release"
        tone="accent"
        art="./art/door-hand-back.png"
        icon={<Ticket size={22} />}
        situation={t('My plans changed')}
        action={t('Hand over my ticket')}
      />
      <Door
        to="/find"
        tone="brand"
        art="./art/door-find-seat.png"
        icon={<Seat size={22} />}
        situation={t('I need this train')}
        action={t('Take someone’s seat')}
      />
    </div>
  )
}

function Door({
  to,
  tone,
  art,
  icon,
  situation,
  action,
}: {
  to: string
  tone: 'brand' | 'accent'
  art: string
  icon: ReactNode
  situation: string
  action: string
}) {
  const t = useT()
  return (
    <Link
      to={to}
      className={cx(
        // Horizontal at every size, and deliberately short: a door is a control,
        // not a card. Width is cheap on this row; height is not, because every
        // pixel of it pushes the landscape further off the fold.
        'r-sheen group flex items-center gap-3 rounded-xl border bg-surface/95 px-3.5 py-2.5 text-left no-underline backdrop-blur-sm sm:gap-3.5 sm:px-5 sm:py-3.5',
        'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
        tone === 'brand'
          ? 'border-brand-line hover:border-brand'
          : 'border-accent-line hover:border-accent',
      )}
    >
      <ArtTile
        src={art}
        icon={icon}
        tone={tone}
        size="xs"
        className="h-9 w-9 transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11"
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11.5px] font-semibold leading-none text-ink-3 sm:text-[12.5px]">
          {t(situation)}
        </span>
        <span className="display text-[16px] leading-tight sm:text-[19px]">{t(action)}</span>
      </span>
      <ArrowRight
        size={20}
        className={cx(
          'ml-auto shrink-0 transition-transform duration-200 group-hover:translate-x-1',
          tone === 'brand' ? 'text-brand' : 'text-accent-deep',
        )}
      />
    </Link>
  )
}

/* ========================================================================== */

function HowItWorks() {
  const t = useT()
  const steps = [
    {
      n: '01',
      art: './art/step-1-hand-back.png',
      icon: <Ticket size={34} />,
      tone: 'accent' as const,
      title: 'Hand it back',
      line: 'Your PNR, then a code to prove it’s yours.',
    },
    {
      n: '02',
      art: './art/step-2-returns.png',
      icon: <Repeat size={34} />,
      tone: 'sky' as const,
      title: 'It stays yours',
      line: 'Listed, but valid, until someone takes it.',
    },
    {
      n: '03',
      art: './art/step-3-travels.png',
      icon: <Seat size={34} />,
      tone: 'brand' as const,
      title: 'The name changes',
      line: 'The railway updates it. You get your fare.',
    },
  ]

  return (
    <section id="how" className="border-t border-line py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow={t('How it works')} title={t('Three steps.')} align="center" />
        <div className="mt-14 flex flex-col items-stretch gap-5 lg:flex-row lg:items-center">
          {steps.map((s, i) => (
            <div key={s.n} className="flex flex-1 flex-col items-center gap-5 lg:flex-row">
              <div className="flex flex-1 flex-col items-center gap-4 rounded-xl border border-line bg-surface px-6 py-8 text-center">
                <ArtTile src={s.art} icon={s.icon} tone={s.tone} size="lg" />
                <div className="flex flex-col gap-2">
                  <span className="tnum text-[12px] font-bold tracking-[0.16em] text-ink-4">
                    {s.n}
                  </span>
                  <h3 className="display text-[21px]">{t(s.title)}</h3>
                  <p className="text-[15px] leading-relaxed text-ink-2">{t(s.line)}</p>
                </div>
              </div>
              {i < steps.length - 1 ? (
                <span className="shrink-0 text-ink-4" aria-hidden="true">
                  <ArrowRight size={24} className="hidden lg:block" />
                  <ArrowDown size={24} className="lg:hidden" />
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ========================================================================== */

/**
 * Three people, one line each.
 *
 * No amounts: the point is that everybody gains, not what any particular seat
 * happens to cost.
 */
function WhyItWorks() {
  const t = useT()
  const wins = [
    {
      art: './art/why-fare-back.png',
      icon: <Wallet size={34} />,
      tone: 'accent' as const,
      who: 'If you can’t travel',
      line: 'Your full fare comes back, instead of nothing.',
    },
    {
      art: './art/why-seat-found.png',
      icon: <Seat size={34} />,
      tone: 'brand' as const,
      who: 'If you need a seat',
      line: 'A real seat on a train that looked full.',
    },
    {
      art: './art/why-railway-earns.png',
      icon: <Repeat size={34} />,
      tone: 'sky' as const,
      who: 'For the railway',
      line: 'A seat that would have travelled empty, filled.',
    },
  ]

  return (
    <section className="border-t border-line bg-canvas-2 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow={t('Why it works')}
          title={t('Nobody loses.')}
          lead={t('One seat, three people, and today all three of them lose. This changes that.')}
          align="center"
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {wins.map((w) => (
            <div
              key={t(w.who)}
              className="flex flex-col items-center gap-4 rounded-xl border border-line bg-surface px-6 py-8 text-center"
            >
              <ArtTile src={w.art} icon={w.icon} tone={w.tone} size="lg" />
              <div className="flex flex-col gap-1.5">
                <h3 className="display text-[19px]">{t(w.who)}</h3>
                <p className="text-[15px] leading-relaxed text-ink-2">{t(w.line)}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ========================================================================== */

/**
 * Makes the hard part of the prototype visible before anyone enters a flow.
 * This is deliberately product evidence, not an architecture diagram: every
 * statement maps to behaviour a reviewer can exercise in the release and find
 * journeys.
 */
function SystemProof() {
  const t = useT()
  const lifecycle = [
    {
      n: '01',
      title: 'Owner verified',
      line: 'A synthetic PNR and OTP fixture prove the release journey.',
    },
    {
      n: '02',
      title: 'Seat enters one pool',
      line: 'Release and search read the same simulated inventory record.',
    },
    {
      n: '03',
      title: 'One buyer holds it',
      line: 'An atomic hold removes the seat from every other result.',
    },
    {
      n: '04',
      title: 'Two outcomes settle',
      line: 'The new ticket and fare recovery update together.',
    },
  ]

  return (
    <section className="border-t border-line bg-canvas-2 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow={t('System proof')}
          title={t('The handoff is working, not staged.')}
          lead={t(
            'Two citizen journeys share one seat record. Release it in one tab, find it in another, and watch the same hold and settlement move both sides.',
          )}
          align="center"
        />

        <div className="r-stagger mt-12 grid gap-3 md:grid-cols-4">
          {lifecycle.map((step, index) => (
            <div
              key={step.n}
              className="relative rounded-xl border border-line bg-surface p-5 shadow-xs"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="tnum text-[12px] font-bold tracking-[0.16em] text-brand">
                  {step.n}
                </span>
                <span
                  className={cx(
                    'h-2.5 w-2.5 rounded-full',
                    index === 2 ? 'r-pulse bg-accent' : 'bg-brand',
                  )}
                />
              </div>
              <h3 className="text-[16.5px] font-bold leading-snug">{t(step.title)}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{t(step.line)}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-brand-line bg-brand-soft p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <Shield size={24} className="text-brand" />
              <h3 className="display text-[20px]">{t('Working in this prototype')}</h3>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              {t(
                'Shared inventory, OTP verification fixtures, single-use seats, expiring holds, payment outcomes, status tracking and multi-tab synchronisation.',
              )}
            </p>
          </div>

          <div className="rounded-xl border border-accent-line bg-accent-soft p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <Repeat size={24} className="text-accent-deep" />
              <h3 className="display text-[20px]">{t('Requires railway partnership')}</h3>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              {t(
                'Live PNR validation, identity checks, official ticket reissue, policy approval, fraud controls and real fare settlement remain mocked.',
              )}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink to="/release">{t('Start with the releaser')}</ButtonLink>
          <ButtonLink to="/find" variant="secondary">
            {t('Start with the traveller')}
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}

/* ========================================================================== */

/** The one full-blue block. Trust is where the brand should feel most present. */
function Trust() {
  const t = useT()
  const points = [
    {
      art: './art/trust-new-ticket.png',
      icon: <Shield size={30} />,
      title: 'No person-to-person transfer',
      line: 'The proposal returns the seat to a controlled pool for official reissue.',
    },
    {
      art: './art/trust-fixed-price.png',
      icon: <Wallet size={30} />,
      title: 'Nobody sets their own price',
      line: 'The proposed policy fixes and caps the fee. No bidding or haggling.',
    },
    {
      art: './art/trust-verified.png',
      icon: <Ticket size={30} />,
      title: 'Both sides are verified',
      line: 'A code proves it is yours. ID before any change.',
    },
    {
      art: './art/trust-one-seat.png',
      icon: <Seat size={30} />,
      title: 'One seat, one ticket',
      line: 'It leaves the list the moment it is taken.',
    },
  ]

  return (
    <section className="bg-brand py-16 text-white sm:py-24">
      <Container>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-white/60">
            {t('Safety')}
          </span>
          <h2 className="display max-w-[16ch] text-[30px] sm:text-[40px]">
            {t('Not a ticket black market.')}
          </h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {points.map((p) => (
            // White cards on the blue panel rather than translucent ones.
            // The artwork is drawn on white, so a translucent blue card left
            // each icon sitting on its own visible white plate; on a white card
            // the plate has nothing to contrast against and the icon simply
            // sits on the card. It also fixes the contrast problem underneath:
            // brand blue artwork on a brand blue panel was very nearly
            // invisible.
            <div
              key={p.title}
              className="flex gap-4 rounded-xl bg-surface p-5 text-ink sm:p-6"
            >
              <ArtTile src={p.art} icon={p.icon} tone="brand" size="sm" />
              <div className="flex flex-col gap-1.5">
                <h3 className="text-[16.5px] font-bold leading-snug">{t(p.title)}</h3>
                <p className="text-[14.5px] leading-relaxed text-ink-2">{t(p.line)}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ========================================================================== */

function Faq() {
  const t = useT()
  const items = [
    {
      q: 'Am I selling my ticket?',
      a: 'No. The proposed service never passes money or a ticket between passengers. The seat returns to a controlled pool, where an authorised railway integration would reissue it and settle the recovery.',
    },
    {
      q: 'Can I choose the price?',
      a: 'No. The proposed policy sets and caps the fee above the standard fare. Nobody can bid or haggle.',
    },
    {
      q: 'What if nobody takes my seat?',
      a: 'You get exactly what cancelling would have paid you. Handing it back can never leave you worse off.',
    },
    {
      q: 'When do I get my money?',
      a: 'The moment someone takes the seat. Until then you can watch the status live.',
    },
    {
      q: 'Is this a real service?',
      a: 'Not yet. This is a working prototype, not affiliated with any railway or booking service. Nothing here touches a real ticket.',
    },
  ]

  return (
    <section className="py-16 sm:py-24">
      <Container size="narrow">
        <SectionHeading eyebrow={t('Questions')} title={t('Five things people ask.')} align="center" />
        <div className="mt-10 flex flex-col">
          {items.map((item) => (
            <details
              key={item.q}
              className="group border-b border-line [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-bold leading-snug hover:text-brand">
                {t(item.q)}
                <span
                  aria-hidden="true"
                  className="relative h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-45"
                >
                  <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 rounded-full bg-current" />
                  <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 rounded-full bg-current" />
                </span>
              </summary>
              <p className="pb-5 pr-10 text-[15.5px] leading-relaxed text-ink-2">{t(item.a)}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ========================================================================== */

/** Yellow band. The one place the accent gets to fill the screen. */
function ClosingCta() {
  const t = useT()
  return (
    <section className="bg-accent py-16 sm:py-20">
      <Container size="narrow">
        <div className="flex flex-col items-center gap-7 text-center">
          <h2 className="display text-[32px] text-ink sm:text-[44px]">
            {t('No seat should travel empty.')}
          </h2>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink to="/release" size="lg">
              {t('Hand back a seat')}
            </ButtonLink>
            {/* variant, not a className override: the button's own variant sets
                text-white, and two utilities for the same property are decided
                by their order in the generated stylesheet rather than by the
                order they are written here — so the label came out white on a
                white button. */}
            <ButtonLink to="/find" size="lg" variant="secondary">
              {t('Find a seat')}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  )
}

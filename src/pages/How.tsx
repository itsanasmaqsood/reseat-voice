import type { ReactNode } from 'react'
import { useT } from '../lib/i18n'
import { rupees, MAX_UPLIFT } from '../domain/pricing'
import { FLAT_CANCELLATION_CHARGE } from '../domain/refundRules'
import {
  ButtonLink,
  Card,
  Container,
  PageTitle,
  SectionHeading,
  cx,
} from '../components/ui'
import { ArrowRight, Seat, Shield, Wallet } from '../components/icons'
import { ArtTile } from '../components/ArtTile'

/**
 * The long explanation, for anyone who wants to know whether this could
 * actually work rather than just how to use it.
 *
 * No marketing voice — but not wordless either. This is the most text-heavy
 * page in the product, and every section now opens with a diagram that states
 * its argument in shapes before the paragraphs state it in sentences. On a
 * booking site read across a dozen first languages, the picture is the part
 * most people will actually take away.
 *
 * Each diagram is an <ArtTile size="wide"> — a tinted placeholder until the
 * real artwork lands in public/art/, so the page is never broken and never
 * waiting.
 */

/** A section-opening diagram: 16:9, full column width, quiet until it loads. */
function Explainer({ src, icon }: { src: string; icon: ReactNode }) {
  return (
    <ArtTile
      src={src}
      icon={icon}
      tone="sky"
      size="wide"
      className="border border-line bg-surface"
    />
  )
}
export function How() {
  const t = useT()
  return (
    <Container className="py-10 sm:py-14">
      <div className="r-rise flex flex-col gap-14">
        <PageTitle
          eyebrow={t('How it works')}
          title={t('What actually happens to your seat')}
          lead={t('ReSeat is not a marketplace. It is one extra option next to Cancel, and a rule about when you get paid.')}
        />

        {/* ---------------------------------------------------------------- */}
        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow={t('The problem')} title={t('Cancelling often returns nothing.')} />
          {/* Each of these four carries an argument the paragraph beside it
              makes in words. A passenger who does not read English closely —
              most of this product's users — gets the shape of the claim from
              the picture and the detail from the text, rather than nothing. */}
          <Split art={<Explainer src="./art/how-cancel-zero.png" icon={<Wallet size={40} />} />}>
            <Card padding="lg" tone="danger">
            <p className="text-[15.5px] leading-relaxed text-ink-2">
              {t('A confirmed Tatkal ticket is not refunded when you cancel it, however early you do that. Neither is any confirmed ticket cancelled within four hours of departure.')}
            </p>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">
              {t('Which means cancelling and simply not turning up pay a passenger exactly the same amount. So many people don’t bother telling anyone, and the seat travels empty — the one outcome that helps nobody.')}
            </p>
          </Card>

          <Card padding="lg">
            <h3 className="text-[16px] font-bold">{t('What the rules currently say')}</h3>
            <div className="mt-3 flex flex-col divide-y divide-line text-[15px]">
              <Row when={t('More than 48 hours before departure')} what={`${t('Flat charge,')} ${rupees(FLAT_CANCELLATION_CHARGE.SL)}–${rupees(FLAT_CANCELLATION_CHARGE['1A'])} ${t('by class')}`} />
              <Row when={t('48 to 12 hours before')} what={t('25% of the fare deducted')} />
              <Row when={t('12 to 4 hours before')} what={t('50% of the fare deducted')} />
              <Row when={t('Less than 4 hours before')} what={t('Nothing refunded')} emphasis />
              <Row when={t('Confirmed Tatkal, at any time')} what={t('Nothing refunded')} emphasis />
            </div>
            <p className="mt-4 border-t border-line pt-4 text-[12.5px] leading-relaxed text-ink-3">
              {t('From the Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015 and IRCTC’s published cancellation rules. This is the only part of the product taken from existing policy — everything below is a proposal.')}
            </p>
            </Card>
          </Split>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section className="flex flex-col gap-5">
          <SectionHeading
            eyebrow={t('The mechanism')}
            title={t('A seat has four states. One of them is new.')}
          />
          <Split art={<Explainer src="./art/how-four-states.png" icon={<Seat size={40} />} />}>
            <div className="grid gap-3 sm:grid-cols-2">
            <StateCard
              seat="solid"
              name={t('Held')}
              sub={t('Booked, journey still intended')}
              body={t('Nothing has changed. This is every ticket today.')}
            />
            <StateCard
              seat="pale"
              name={t('Offered')}
              sub={t('Listed, and still yours')}
              body={t('The request has been sent and the railway has not answered. Your ticket is still valid, and you can still pull the request.')}
            />
            <StateCard
              seat="outline"
              name={t('Transferred')}
              sub={t('Same ticket, new name')}
              body={t('IRCTC changes the passenger details on the same PNR, against the new traveller’s ID. Your fare is refunded the moment it happens.')}
            />
            <StateCard
              seat="amber"
              name={t('Untaken')}
              sub={t('Nobody needed it')}
              body={t('Your ticket was never altered. Travel on it, or cancel under the normal rules — you are exactly where you would have been.')}
            />
            </div>
          </Split>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow={t('The money')} title={t('Where each rupee goes.')} />
          <Split art={<Explainer src="./art/how-money-split.png" icon={<Wallet size={40} />} />}>
            <Card padding="lg">
            <div className="flex flex-col gap-4 text-[15.5px] leading-relaxed text-ink-2">
              <p>
                {t('The passenger who hands a seat over is refunded their full fare — every rupee they originally paid. Never more than that, so nobody can profit from holding a booking they cannot use.')}
              </p>
              <p>
                The passenger who takes it pays the standard fare plus a transfer fee, capped at
                {' '}{Math.round(MAX_UPLIFT * 100)}% of the fare. The fee rises closer to departure
                and stops at the cap. IRCTC sets it; nobody bids and nobody negotiates.
              </p>
              <p>
                {t('That fee is IRCTC’s, in full, at the moment of transfer. Today a seat like this travels empty and earns nothing, so the fee is revenue that does not exist under the current rules — which is the reason the railway would run this at all.')}
              </p>
            </div>
            </Card>
          </Split>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section className="flex flex-col gap-5">
          <SectionHeading
            eyebrow={t('The boundary')}
            title={t('What this is deliberately not.')}
            lead={t('These constraints are load-bearing. Remove any one of them and this becomes ticket resale, which is a different thing entirely.')}
          />
          <Split art={<Explainer src="./art/how-not-a-transfer.png" icon={<Shield size={40} />} />}>
            <div className="flex flex-col gap-3">
            <Boundary
              title={t('Not a private handover')}
              body={t('The railway makes the change, against the new traveller’s ID, inside its own system. No PNR is messaged, forwarded or sold between two people.')}
            />
            <Boundary
              title={t('Not a resale business')}
              body={t('Passengers never sell to each other, never set a price, and never choose who receives the seat.')}
            />
            <Boundary
              title={t('Not a price anyone can bid on')}
              body={t('The price is set by the platform and capped. Scarcity cannot be auctioned.')}
            />
            <Boundary
              title={t('Not a way to choose who gets it')}
              body={t('Existing rules allow a change to close family, once, in writing, well before departure — and let you name the person. This does not widen that. You never learn who takes the seat and you cannot pick them; the railway matches whoever asks for that train first.')}
            />
            </div>
          </Split>
          <Card padding="lg" tone="accent">
            <h3 className="text-[16px] font-bold text-accent-deep">
              {t('What would need to change for this to be real')}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-accent-deep/85">
              {t('Paying a refund that depends on whether a seat is refilled is not permitted under the current refund rules. This is a proposal to amend them, and it is presented as one. Nothing in this prototype works around an existing rule.')}
            </p>
          </Card>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/release" size="lg" full>
            {t('Try handing back a seat')}
            <ArrowRight size={19} />
          </ButtonLink>
          <ButtonLink to="/disclosure" variant="secondary" size="lg" full>
            {t('What is real, what is faked')}
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}

/**
 * A section body: the diagram on the left, the prose on the right.
 *
 * The diagram sticks while the prose beside it scrolls, so on a long section
 * the picture stays with the words it belongs to. One column below `lg`, where
 * side-by-side would leave both halves too narrow to read.
 */
function Split({ art, children }: { art: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-10">
      <div className="lg:sticky lg:top-[92px]">{art}</div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </div>
  )
}

function Row({ when, what, emphasis }: { when: string; what: string; emphasis?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <span className="text-ink-2">{when}</span>
      <span
        className={cx(
          'font-bold sm:shrink-0 sm:text-right',
          emphasis ? 'text-danger' : 'text-ink',
        )}
      >
        {what}
      </span>
    </div>
  )
}

/**
 * One of the four seat states, painted as the seat beside it is painted.
 *
 * The diagram is four chairs in four finishes — solid blue, pale blue, an
 * uncoloured outline, solid yellow — and the cards repeat those finishes in the
 * same left-to-right order. That is the whole mechanism: a reader looks at the
 * outlined chair, finds the outlined card, and is reading the right paragraph
 * without having matched a single word. The outline card is genuinely unfilled
 * and dashed, because a tinted "nearly outline" card would break the one
 * correspondence this section depends on.
 *
 * The finish covers the whole card rather than sitting in a stripe down one
 * edge, so the match survives being seen from across the page.
 */
const SEAT_FINISH = {
  solid: {
    card: 'bg-brand border-brand',
    label: 'text-white/70',
    title: 'text-white',
    body: 'text-white/85',
  },
  pale: {
    card: 'bg-brand-soft border-brand-line',
    // Brand blue on the soft brand tint measures 4.49:1 — a hair under AA at
    // this 12px label size. The hover blue clears it and reads as the same
    // colour to anyone not holding a contrast meter.
    label: 'text-brand-hover',
    title: 'text-ink',
    body: 'text-ink-2',
  },
  outline: {
    card: 'border-2 border-dashed border-line-2 bg-transparent',
    label: 'text-ink-3',
    title: 'text-ink',
    body: 'text-ink-2',
  },
  amber: {
    card: 'bg-accent border-accent',
    label: 'text-accent-deep',
    title: 'text-ink',
    body: 'text-ink/75',
  },
} as const

function StateCard({
  name,
  sub,
  body,
  seat,
}: {
  name: string
  sub: string
  body: string
  /** Which chair in the picture this card is. Left to right. */
  seat: keyof typeof SEAT_FINISH
}) {
  const f = SEAT_FINISH[seat]
  return (
    <div className={cx('flex flex-col gap-1.5 rounded-xl border p-6 sm:p-8', f.card)}>
      <span className={cx('text-[12px] font-bold uppercase tracking-[0.12em]', f.label)}>
        {name}
      </span>
      <span className={cx('text-[16px] font-bold leading-snug', f.title)}>{sub}</span>
      <p className={cx('text-[14.5px] leading-relaxed', f.body)}>{body}</p>
    </div>
  )
}

function Boundary({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex gap-4 rounded-lg border border-line bg-surface p-5">
      <span
        aria-hidden="true"
        className="mt-1 h-5 w-5 shrink-0 rounded-full border-2 border-danger-line bg-danger-soft"
      />
      <div className="flex flex-col gap-1.5">
        <h3 className="text-[16px] font-bold leading-snug">{title}</h3>
        <p className="text-[14.5px] leading-relaxed text-ink-2">{body}</p>
      </div>
    </div>
  )
}

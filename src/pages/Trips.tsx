import { useApp, useNow } from '../state/AppState'
import { useT } from '../lib/i18n'
import { findTrain } from '../domain/catalog'
import { CLASS_NAME } from '../domain/refundRules'
import { rupees } from '../domain/pricing'
import { clockTime, countdown, shortDate } from '../domain/time'
import type { ReleaseRecord } from '../domain/types'
import {
  Badge,
  ButtonLink,
  Card,
  Container,
  Divider,
  EmptyState,
  LineItem,
  Money,
  PageTitle,
  cx,
} from '../components/ui'
import { JourneyLine, TrainIdentity } from '../components/travel'
import { ArrowRight, Ticket as TicketIcon } from '../components/icons'
import { ArtTile } from '../components/ArtTile'
import { Link } from '../lib/router'

/**
 * Everything this browser has done, in one place.
 *
 * Releases and tickets are kept visually distinct — one is money coming back,
 * the other is a journey — because conflating them into a single "activity"
 * list would make both harder to scan.
 */
export function Trips() {
  const t = useT()
  const { state } = useApp()
  const now = useNow(30_000)

  const empty = state.releases.length === 0 && state.bookings.length === 0

  return (
    <Container className="py-10 sm:py-14">
      <div className="r-rise flex flex-col gap-8">
        <PageTitle
          title={t('My trips')}
          lead={t('Seats you have released and tickets you have taken. Stored only in this browser.')}
        />

        {empty ? (
          <EmptyState
            icon={<ArtTile src="./art/state-no-trips.png" icon={<TicketIcon size={34} />} tone="sky" size="lg" className="bg-transparent" />}
            title={t('Nothing here yet')}
            action={
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <ButtonLink to="/release" variant="secondary">
                  {t('Hand back a seat')}
                </ButtonLink>
                <ButtonLink to="/find">{t('Find a seat')}</ButtonLink>
              </div>
            }
          >
            {t('Release a seat you can’t use, or take one that someone else released. Both will show up here.')}
          </EmptyState>
        ) : null}

        {state.releases.length > 0 ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-ink-3">
              {t('Seats you released')}
            </h2>
            <div className="r-stagger flex flex-col gap-3">
              {state.releases.map((r) => (
                <ReleaseRow key={r.id} record={r} now={now} />
              ))}
            </div>
          </section>
        ) : null}

        {state.bookings.length > 0 ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-ink-3">
              {t('Tickets you took')}
            </h2>
            <div className="r-stagger flex flex-col gap-3">
              {state.bookings.map((b) => {
                const train = findTrain(b.trainId)
                if (!train) return null
                return (
                  <Card key={b.pnr} padding="lg" className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <TrainIdentity train={train} />
                      <Badge tone="brand">{t('Confirmed')}</Badge>
                    </div>
                    <JourneyLine
                      fromCode={train.fromCode}
                      toCode={train.toCode}
                      departsAt={b.departsAt}
                      arrivesAt={b.departsAt + train.durationMinute * 60_000}
                      durationMinute={train.durationMinute}
                      size="sm"
                    />
                    <Divider />
                    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                      <dl className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]">
                        <div>
                          <dt className="text-ink-3">PNR</dt>
                          <dd className="tnum font-bold">{b.pnr}</dd>
                        </div>
                        <div>
                          <dt className="text-ink-3">{t('Passenger')}</dt>
                          <dd className="font-bold">{b.passenger.name}</dd>
                        </div>
                        <div>
                          <dt className="text-ink-3">{t('Berth')}</dt>
                          <dd className="tnum font-bold">
                            {b.coach} · {b.berth} · {b.klass}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-3">{t('Departs')}</dt>
                          <dd className="tnum font-bold">
                            {shortDate(b.departsAt)}, {clockTime(b.departsAt)}
                          </dd>
                        </div>
                      </dl>
                      <Money value={rupees(b.total)} size="md" />
                    </div>
                  </Card>
                )
              })}
            </div>
          </section>
        ) : null}
      </div>
    </Container>
  )
}

function ReleaseRow({ record, now }: { record: ReleaseRecord; now: number }) {
  const t = useT()
  const train = findTrain(record.ticket.trainId)
  if (!train) return null

  const isWithdrawn = record.stage === 'WITHDRAWN'
  const tone =
    record.stage === 'REALLOCATED'
      ? 'brand'
      : record.stage === 'EXPIRED' || isWithdrawn
        ? 'neutral'
        : 'accent'
  const label =
    record.stage === 'REALLOCATED'
      ? 'Paid'
      : record.stage === 'EXPIRED'
        ? 'Not taken'
        : isWithdrawn
          ? 'Taken off the list'
          : 'Waiting for a taker'
  const timeLeft = countdown(record.ticket.departsAt - now)

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <TrainIdentity train={train} />
        <Badge tone={tone}>{t(label)}</Badge>
      </div>

      <JourneyLine
        fromCode={train.fromCode}
        toCode={train.toCode}
        departsAt={record.ticket.departsAt}
        arrivesAt={record.ticket.departsAt + train.durationMinute * 60_000}
        durationMinute={train.durationMinute}
        size="sm"
      />

      <p className="text-[13px] text-ink-3">
        {shortDate(record.ticket.departsAt)} · {CLASS_NAME[record.ticket.klass]} ·{' '}
        {record.ticket.coach} · {record.ticket.berth}
        {record.stage === 'RELEASED' && timeLeft ? ` · ${timeLeft} until departure` : null}
      </p>

      <Divider />

      <div className="flex flex-col divide-y divide-line">
        {record.stage === 'REALLOCATED' ? (
          <LineItem label={t('Paid to you')} value={rupees(record.paidOut ?? 0)} emphasis tone="brand" />
        ) : record.stage === 'EXPIRED' ? (
          <LineItem
            label={t('Paid to you')}
            hint={t('The same as cancelling would have paid')}
            value={rupees(record.paidOut ?? record.guaranteed)}
            emphasis
          />
        ) : isWithdrawn ? (
          // No money line at all. Nothing was paid and nothing is owed, because
          // the ticket was never altered — quoting a rupee figure here would
          // imply a transaction that did not happen.
          <LineItem
            label={t('Your ticket')}
            hint={t('Never altered while it was listed')}
            value="Still valid"
            emphasis
          />
        ) : (
          <>
            <LineItem
              label={t('Payable if taken')}
              value={rupees(record.guaranteed + record.contingent)}
              emphasis
              tone="brand"
            />
            <LineItem label={t('Guaranteed either way')} value={rupees(record.guaranteed)} tone="muted" />
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="tnum text-[13px] font-semibold tracking-[0.06em] text-ink-3">
          {record.reference}
        </span>
        <Link
          to={`/release/status/${record.reference}`}
          className={cx(
            'inline-flex items-center gap-1.5 text-[14px] font-bold text-brand no-underline',
          )}
        >
          {t('View status')}
          <ArrowRight size={16} />
        </Link>
      </div>
    </Card>
  )
}

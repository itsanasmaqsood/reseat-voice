import { useEffect } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { useApp, useNow } from '../../state/AppState'
import { rupees, settlement } from '../../domain/pricing'
import { findTrain } from '../../domain/catalog'
import { countdown } from '../../domain/time'
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  DemoNote,
  Col,
  FlowPage,
  LineItem,
  LiveDot,
  Money,
  StepGrid,
  StepHead,
  Timeline,
  type TimelineState,
} from '../../components/ui'
import { TrainIdentity } from '../../components/travel'
import { ArrowLeft, ArrowRight } from '../../components/icons'
import { useCurrentRelease } from './shared'

/**
 * Step 5 — where the seat has got to.
 *
 * The timeline shows one pending step and never pretends to know how it ends.
 * The demo controls at the bottom exist because both endings matter: a
 * prototype that can only demonstrate the happy path is not being honest about
 * what it is proposing.
 */
export function Status({ reference }: { reference?: string }) {
  const t = useT()
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()
  const record = useCurrentRelease(reference)
  const now = useNow()

  // Nothing to show means the URL was opened cold or the demo was reset.
  useEffect(() => {
    if (!record) navigate('/release', { replace: true })
  }, [record, navigate])

  if (!record) return null

  const train = findTrain(record.ticket.trainId)
  const seat = state.pool.find((s) => s.id === record.seatId)
  if (!train) return null

  const msLeft = record.ticket.departsAt - now
  const timeLeft = countdown(msLeft)
  const isPending = record.stage === 'RELEASED'
  const isPaid = record.stage === 'REALLOCATED'
  const isExpired = record.stage === 'EXPIRED'
  const isWithdrawn = record.stage === 'WITHDRAWN'

  const stageOf = (done: boolean, active = false): TimelineState =>
    done ? 'done' : active ? 'active' : 'todo'

  return (
    <FlowPage fit>
      <div className="flex items-start justify-between gap-3">
        <StepHead
          eyebrow={`Reference ${record.reference}`}
          title={t('Where your seat has got to')}
        />
        {isPending ? <LiveDot /> : null}
      </div>

      {/* Two columns, because this screen is one narrative (the timeline) sitting
          beside one set of numbers. Stacked, it ran past the fold on a laptop. */}
      <StepGrid>
        <Col span={7} className="flex flex-col gap-3.5">

      {isPaid ? (
        <Card padding="md" tone="brand" className="flex flex-col gap-3">
          <span className="text-[13px] font-bold uppercase tracking-[0.09em] text-brand-deep/70">
            {t('Paid to you')}
          </span>
          <Money value={rupees(record.paidOut ?? 0)} size="xl" tone="brand" />
          <p className="text-[15px] leading-relaxed text-brand-deep/85">
            Your seat was taken by another passenger, who received a simulated reissued ticket.
            Cancelling would have paid you {rupees(record.guaranteed)}. Real settlement requires
            railway integration.
          </p>
        </Card>
      ) : null}

      {isExpired ? (
        <Alert tone="warning" title={t('Nobody took your seat in time')}>
          The train has departed. You received {rupees(record.paidOut ?? record.guaranteed)} — exactly
          what cancelling would have paid. Nothing extra was lost by trying.
        </Alert>
      ) : null}

      {/* Withdrawal is not an undo. The ticket was never cancelled and never
          altered while it waited, so there is nothing to reverse — which is the
          entire reason listing can honestly be described as free. */}
      {isWithdrawn ? (
        <Alert tone="info" title={t('Taken off the list')}>
          {t('Your ticket was never altered. Travel on it, or cancel it under the normal rules.')}
        </Alert>
      ) : null}

      <Card padding="md">
        <Timeline
          items={[
            {
              title: 'Ticket submitted',
              detail: `PNR ${record.ticket.pnr}`,
              state: 'done',
            },
            {
              title: 'Ticket verified',
              detail: 'Confirmed booking, eligible for release',
              state: 'done',
            },
            {
              title: 'Seat released',
              detail: `${record.ticket.coach} · ${record.ticket.berth} returned to the railway`,
              state: 'done',
            },
            {
              title: isWithdrawn ? 'Taken off the list' : isExpired ? 'Not reallocated' : 'Reissue',
              detail: isPaid
                ? 'A new synthetic ticket was issued'
                : isWithdrawn
                  ? 'You withdrew it before anyone took it'
                  : isExpired
                    ? 'The train departed with the seat unclaimed'
                    : timeLeft
                      ? `Offered to passengers on this train · ${timeLeft} until departure`
                      : 'Departure has passed',
              state: isPaid ? 'done' : isExpired || isWithdrawn ? 'failed' : 'active',
            },
            {
              title: isWithdrawn ? 'Ticket still yours' : 'Completed',
              detail: isPaid
                ? `${rupees(record.paidOut ?? 0)} paid to you`
                : isWithdrawn
                  ? 'Unaltered and still valid'
                  : isExpired
                    ? `${rupees(record.paidOut ?? record.guaranteed)} paid to you`
                : 'Fare recovery settles when an authorised reissue succeeds',
              state: stageOf(isPaid || isExpired || isWithdrawn),
            },
          ]}
        />
        </Card>
        </Col>

        <Col span={5} className="flex flex-col gap-3.5">
      {/* No journey block here. The train and the times were on the two screens
          before this one and are on the ticket itself; repeating them cost a
          third of this screen's height and told the passenger nothing new. The
          train's name stays as a single line, because a reference number needs
          something human next to it. */}
      <Card padding="md" className="flex flex-col gap-3">
        <TrainIdentity train={train} />

        {/* A withdrawn seat has no money attached to it in either direction.
            Leaving "payable to you if taken" on screen would quote a figure for
            a transaction that can no longer happen. */}
        <div className="flex flex-col divide-y divide-line">
          {isWithdrawn ? (
            <LineItem
              label={t('Your ticket')}
              hint={t('Never altered while it was listed')}
              value="Still valid"
              emphasis
            />
          ) : null}
          {!isWithdrawn && seat && isPending ? (
            <LineItem
              label={t('Offered to passengers at')}
              hint={t('Standard fare plus a capped reallocation amount')}
              value={rupees(seat.price)}
            />
          ) : null}
          {isPaid && seat ? (
            <LineItem label={t('Paid by the new passenger')} value={rupees(seat.price)} />
          ) : null}
          {!isWithdrawn ? (
            <>
              <LineItem
                label={isPaid ? 'Paid to you' : 'Payable to you if taken'}
                value={rupees(record.guaranteed + record.contingent)}
                emphasis
                tone="brand"
              />
              <LineItem label={t('If nobody takes it')} value="Ticket unchanged" tone="muted" />
            </>
          ) : null}
        </div>

        {isPaid && seat ? (
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            {Math.round(
              (settlement({ fare: record.ticket.fare, price: seat.price }).returnedToPassenger /
                seat.price) *
                100,
            )}
            % of what the new passenger paid came back to you. The rest is what the railway keeps.
          </p>
        ) : null}
      </Card>

      {/* One card, not three.

          The withdrawal is a real passenger action and the two buttons under
          it are simulation shortcuts, so they are separated by a rule and by
          the "prototype only" mark rather than by whitespace. Three stacked
          cards cost 180px of card padding for no meaning, and pushed this
          screen past the fold on a laptop. */}
      {isPending ? (
        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-[15px] font-bold">{t('Changed your mind?')}</h2>
            <p className="text-[13.5px] leading-snug text-ink-2">
              {t('Your ticket was never altered, so you simply keep it.')}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => dispatch({ type: 'WITHDRAW_RELEASE', releaseId: record.id })}
          >
            <ArrowLeft size={17} />
            {t('Take my seat off the list')}
          </Button>

          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-3">
              {t('Demo controls')}
            </span>
            <DemoNote>{t('Prototype only')}</DemoNote>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              size="sm"
              full
              onClick={() =>
                dispatch({ type: 'SIMULATE_TAKEN', releaseId: record.id, now: Date.now() })
              }
            >
              {t('Someone takes the seat')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              full
              onClick={() => dispatch({ type: 'EXPIRE_RELEASE', releaseId: record.id })}
            >
              {t('Train departs unclaimed')}
            </Button>
          </div>
        </Card>
      ) : null}
        </Col>
      </StepGrid>

      <div className="flex flex-col gap-3 sm:flex-row">
        <ButtonLink to="/trips" variant="secondary" full>
          {t('My trips')}
        </ButtonLink>
        <ButtonLink to="/find" full>
          {t('Find a seat')}
          <ArrowRight size={19} />
        </ButtonLink>
      </div>
    </FlowPage>
  )
}

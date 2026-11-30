import { Link, useRouter } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { useApp, useNow } from '../../state/AppState'
import { findTrain, station } from '../../domain/catalog'
import { CLASS_NAME } from '../../domain/refundRules'
import { maskName } from '../../domain/tickets'
import { countdown, shortDate } from '../../domain/time'
import { MINUTE } from '../../domain/time'
import {
  Badge,
  Button,
  Card,
  Divider,
  Col,
  FlowPage,
  KeyValue,
  StepAction,
  StepGrid,
  StepHead,
  cx,
} from '../../components/ui'
import { JourneyLine, TrainIdentity } from '../../components/travel'
import { ArrowLeft, ArrowRight, Check, Clock } from '../../components/icons'
import { ReleaseProgress, useReleaseGuard } from './shared'

/**
 * Step 2 — is this the right ticket, and can it be released?
 *
 * The passenger's own name is masked. They only need enough to recognise the
 * booking, and a prototype should not display more identity than it needs to.
 */
export function Verify() {
  const t = useT()
  const ok = useReleaseGuard('ticket')
  const { state } = useApp()
  const { navigate } = useRouter()
  const now = useNow()

  const ticket = state.release.ticket
  if (!ok || !ticket) return null

  const train = findTrain(ticket.trainId)
  if (!train) return null

  const msLeft = ticket.departsAt - now
  const timeLeft = countdown(msLeft)
  const closingSoon = msLeft < 90 * MINUTE

  return (
    <FlowPage>
      <StepHead
        progress={<ReleaseProgress current={1} />}
        eyebrow="Step 2"
        title={t('Is this the right ticket?')}
        lead={t('It stays valid until the railway acknowledges the request.')}
      />

      {/* Eight and four. The booking is what the passenger is checking, so it
          leads and carries the button; whether it is eligible is a verdict on
          that booking and belongs beside it, where it can be read first and
          confirmed against the details without scrolling between them. */}
      <StepGrid>
        <Col span={8}>
          <Card padding="none" className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-canvas-2 px-5 py-3.5 sm:px-6">
          <TrainIdentity train={train} />
          <Badge tone={ticket.quota === 'TATKAL' ? 'accent' : 'neutral'}>
            {ticket.quota === 'TATKAL' ? 'Tatkal' : 'General'}
          </Badge>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-6">
          <JourneyLine
            fromCode={train.fromCode}
            toCode={train.toCode}
            departsAt={ticket.departsAt}
            arrivesAt={ticket.departsAt + train.durationMinute * MINUTE}
            durationMinute={train.durationMinute}
          />
          {/* Station names, not a second journey line: the codes above already
              carry the route, and this row exists only to disambiguate them. */}
          <p className="text-[13.5px] text-ink-3">
            {shortDate(ticket.departsAt)} · {station(train.fromCode).name} →{' '}
            {station(train.toCode).name}
          </p>

          <Divider />

          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
            <KeyValue label={t('Passenger')} value={maskName(ticket.passengerName)} />
            <KeyValue label="Class" value={`${ticket.klass} · ${CLASS_NAME[ticket.klass]}`} />
            <KeyValue label={t('Coach / Seat')} value={`${ticket.coach} · ${ticket.berth}`} />
            <KeyValue label="Status" value="Confirmed" />
          </dl>
        </div>
      </Card>

          <StepAction>
            <Button size="lg" full onClick={() => navigate('/release/otp')}>
              {t('Continue')}
              <ArrowRight size={19} />
            </Button>
            <Link
              to="/release"
              className="inline-flex items-center justify-center gap-1.5 py-2 text-[15px] font-semibold text-ink-2 no-underline hover:text-ink"
            >
              <ArrowLeft size={16} />
              {t('Use a different PNR')}
            </Link>
          </StepAction>
        </Col>

        <Col span={4}>
      {/* Eligibility and the clock on one row.
          They were an alert and a strip stacked on top of each other, saying
          overlapping things in 130px. A passenger needs two facts here — yes it
          can go back, and how long they have — and both fit on one line. */}
      <div
        className={cx(
          'flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-md border px-4 py-3 text-[14.5px] font-semibold',
          closingSoon
            ? 'border-accent-line bg-accent-soft text-accent-deep'
            : 'border-brand-line bg-brand-soft text-brand-deep',
        )}
      >
        <Check size={18} className="shrink-0" />
        <span>{t('Can be handed over')}</span>
        {timeLeft ? (
          <>
            <span className="text-ink-4" aria-hidden="true">
              ·
            </span>
            <Clock size={17} className="shrink-0" />
            <span className="tnum">{t('Departs in')} {timeLeft}</span>
          </>
        ) : null}
            {closingSoon ? (
              <span className="font-normal">{t('— transfers close about four hours before, when the chart is prepared')}</span>
            ) : null}
          </div>

        </Col>
      </StepGrid>
    </FlowPage>
  )
}

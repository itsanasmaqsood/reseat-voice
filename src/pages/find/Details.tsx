import { useRouter } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { useApp, useNow } from '../../state/AppState'
import { findTrain, station } from '../../domain/catalog'
import { CLASS_NAME } from '../../domain/refundRules'
import { MAX_UPLIFT, seatPrice, rupees } from '../../domain/pricing'
import { countdown, MINUTE, shortDate } from '../../domain/time'
import {
  Button,
  ButtonLink,
  Card,
  DemoNote,
  Divider,
  Col,
  FlowPage,
  KeyValue,
  LineItem,
  StepAction,
  StepGrid,
  StepHead,
} from '../../components/ui'
import { JourneyLine, ReleasedBadge, TrainIdentity } from '../../components/travel'
import { Alert as AlertIcon, ArrowLeft, ArrowRight, Shield } from '../../components/icons'
import { CoachMap } from '../../components/CoachMap'
import { FindProgress, useFindGuard, useSelectedSeat } from './shared'

/**
 * Step 3 — review the seat before giving any details.
 *
 * The price is broken into standard fare and reallocation amount, with the cap
 * stated on screen. A passenger buying scarce inventory deserves to see exactly
 * what the premium is and what stops it growing.
 */
export function Details() {
  const t = useT()
  const ok = useFindGuard('seat')
  const { state } = useApp()
  const { navigate } = useRouter()
  const now = useNow()
  const seat = useSelectedSeat()

  if (!ok || !seat) return null
  const train = findTrain(seat.trainId)
  if (!train) return null

  const pricing = seatPrice({
    standardFare: seat.originalFare,
    msToDeparture: seat.departsAt - now,
  })
  const timeLeft = countdown(seat.departsAt - now)

  return (
    <FlowPage>
      <StepHead
        progress={<FindProgress current={2} />}
        eyebrow="Step 3"
        title={t('Review this seat')}
        lead={t('Check the journey and the price. Nothing is charged until you confirm payment.')}
      />

      {/* Seven and five. The journey and what it costs are what is being
          reviewed, so they lead and carry the button. The coach plan sits
          beside them: a berth number is not a place, and this is the screen
          where "S7 · 42" stops being a code and becomes somewhere in a train. */}
      <StepGrid>
        <Col span={7}>
          <Card padding="none" className="overflow-hidden border-accent-line">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-canvas-2 px-5 py-3.5 sm:px-6">
          <TrainIdentity train={train} />
          <ReleasedBadge />
        </div>

        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <JourneyLine
            fromCode={train.fromCode}
            toCode={train.toCode}
            departsAt={seat.departsAt}
            arrivesAt={seat.departsAt + train.durationMinute * MINUTE}
            durationMinute={train.durationMinute}
          />
          <p className="hidden text-[14px] text-ink-3 sm:block">
            {shortDate(seat.departsAt)} · {station(train.fromCode).name} →{' '}
            {station(train.toCode).name}
            {timeLeft ? ` · departs in ${timeLeft}` : null}
          </p>

          <Divider />

          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
            <KeyValue label="Class" value={`${seat.klass} · ${CLASS_NAME[seat.klass]}`} />
            <KeyValue label={t('Coach / Seat')} value={`${seat.coach} · ${seat.berth}`} />
            <KeyValue label={t('Passengers')} value={String(state.find.query.passengers)} />
          </dl>
        </div>
      </Card>

      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <h2 className="text-[16px] font-bold">{t('Price')}</h2>
          <DemoNote />
        </div>
        <div className="mt-3 flex flex-col divide-y divide-line">
          <LineItem label={t('Standard fare')} value={rupees(pricing.standardFare)} />
          <LineItem
            label={t('Reallocation amount')}
            hint={pricing.reason}
            value={`+ ${rupees(pricing.upliftAmount)}`}
          />
          <LineItem label={t('You pay')} value={rupees(pricing.price)} emphasis />
        </div>
        <p className="mt-3 border-t border-line pt-3 text-[12px] leading-relaxed text-ink-3">
          Capped at {Math.round(MAX_UPLIFT * 100)}% above the standard fare. Passengers never set
          this price and cannot bid against each other. Most of what you pay is returned to the
          passenger who released the seat.
        </p>
      </Card>

          <StepAction>
        <Button size="lg" full onClick={() => navigate('/find/passenger')}>
          {t('Continue')}
          <ArrowRight size={19} />
        </Button>
        <ButtonLink to="/find/results" variant="ghost" full>
          <ArrowLeft size={16} />
          {t('Back to results')}
        </ButtonLink>
          </StepAction>
        </Col>

        <Col span={5}>
          <CoachMap coach={seat.coach} berth={seat.berth} />

          <div className="flex flex-col gap-2">
            <p className="flex items-start gap-2.5 text-[14px] leading-snug text-brand-deep">
              <Shield size={17} className="mt-px shrink-0 text-brand" />
              <span>{t('IRCTC puts this booking into your name, against the ID you enter next.')}</span>
            </p>
            <p className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink-3">
              <AlertIcon size={17} className="mt-px shrink-0" />
              <span>{t('Prototype — no payment is taken and no railway issues anything.')}</span>
            </p>
          </div>
        </Col>
      </StepGrid>
    </FlowPage>
  )
}

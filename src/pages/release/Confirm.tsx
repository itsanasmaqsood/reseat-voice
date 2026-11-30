import { Link } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { rupees } from '../../domain/pricing'
import { findTrain, station } from '../../domain/catalog'
import { MINUTE, shortDate } from '../../domain/time'
import {
  ButtonLink,
  Card,
  Divider,
  FlowBody,
  FlowPage,
  KeyValue,
  Money,
  StickyActions,
} from '../../components/ui'
import { JourneyLine, TrainIdentity } from '../../components/travel'
import { ArtTile } from '../../components/ArtTile'
import { ArrowRight, Check } from '../../components/icons'
import { useCurrentRelease, useReleaseGuard } from './shared'

/**
 * Step 4 — it is done.
 *
 * No progress bar here. The flow is finished, and leaving a stepper on screen
 * would suggest there is still something owed. The one job of this screen is to
 * make the outcome feel settled and hand over a reference the passenger can
 * quote.
 */
export function Confirm() {
  const t = useT()
  const ok = useReleaseGuard('record')
  const record = useCurrentRelease()
  if (!ok || !record) return null

  const train = findTrain(record.ticket.trainId)
  if (!train) return null

  return (
    <FlowPage fit>
      <FlowBody className="sm:gap-6">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <ArtTile
            src="./art/state-handed-back.png"
            icon={
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white">
                <Check size={28} />
              </span>
            }
            size="md"
            className="r-pop bg-transparent"
          />
          <div className="flex flex-col gap-2">
            <h1 className="display text-[28px] leading-[1.1] sm:text-[34px]">
              {t('Your seat is on the list.')}
            </h1>
            <p className="mx-auto max-w-[46ch] text-[14.5px] leading-snug text-ink-2">
              {t('Your ticket stays valid until the railway acknowledges the request.')}
            </p>
          </div>
        </div>

        <Card padding="md" className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-0.5 rounded-lg bg-canvas-2 py-3.5">
            <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-ink-3">
              {t('Reference')}
            </span>
            <span className="tnum text-[25px] font-bold tracking-[0.08em] text-ink">
              {record.reference}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            <TrainIdentity train={train} />
            <JourneyLine
              fromCode={train.fromCode}
              toCode={train.toCode}
              departsAt={record.ticket.departsAt}
              arrivesAt={record.ticket.departsAt + train.durationMinute * MINUTE}
              durationMinute={train.durationMinute}
            />
            <p className="text-[13.5px] text-ink-3">
              {shortDate(record.ticket.departsAt)} · {station(train.fromCode).name} →{' '}
              {station(train.toCode).name}
            </p>
          </div>

          <Divider />

          <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
            <KeyValue
              label={t('Seat handed back')}
              value={`${record.ticket.coach} · ${record.ticket.berth}`}
            />
            <KeyValue label={t('Your booking')} value="Still valid" />
          </dl>

          <Divider />

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-bold uppercase tracking-[0.09em] text-ink-3">
                {t('Refunded if it is taken')}
              </span>
              <Money value={rupees(record.guaranteed + record.contingent)} size="lg" tone="brand" />
            </div>
            <div className="flex flex-col gap-1 text-right">
              <span className="text-[13px] font-bold uppercase tracking-[0.09em] text-ink-3">
                {t('If nobody takes it')}
              </span>
              <Money value={rupees(record.guaranteed)} size="md" tone="muted" />
            </div>
          </div>
        </Card>
      </FlowBody>

      <StickyActions>
          <ButtonLink to="/release/status" size="lg" full>
            {t('View status')}
            <ArrowRight size={19} />
          </ButtonLink>
          <Link
            to="/find"
            className="py-2 text-center text-[15px] font-semibold text-ink-2 no-underline hover:text-ink"
          >
            {t('See it from the other side')}
          </Link>
      </StickyActions>
    </FlowPage>
  )
}

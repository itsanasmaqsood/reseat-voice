import { Link } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { useApp } from '../../state/AppState'
import { findTrain, station } from '../../domain/catalog'
import { rupees } from '../../domain/pricing'
import {
  ButtonLink,
  Card,
  DemoNote,
  FlowBody,
  FlowPage,
  LineItem,
  StickyActions,
} from '../../components/ui'
import { TicketStub } from '../../components/travel'
import { ArtTile } from '../../components/ArtTile'
import { ArrowRight, Check } from '../../components/icons'
import { useFindGuard } from './shared'

/**
 * Step 6 — the ticket.
 *
 * The ticket itself is the whole screen. Everything else is a caption to it.
 */
export function Success() {
  const t = useT()
  const ok = useFindGuard('issued')
  const { state } = useApp()

  const ticket = state.bookings.find((b) => b.pnr === state.find.issuedPnr)
  if (!ok || !ticket) return null

  const train = findTrain(ticket.trainId)
  if (!train) return null

  return (
    <FlowPage fit>
      <FlowBody className="sm:gap-6">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <ArtTile
            src="./art/state-ticket-issued.png"
            icon={
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white">
                <Check size={28} />
              </span>
            }
            size="lg"
            className="r-pop bg-transparent"
          />
          <div className="flex flex-col gap-2.5">
            <h1 className="display text-[36px] leading-[1.1] sm:text-[46px]">{t('You’re booked.')}</h1>
            <p className="mx-auto max-w-[46ch] text-[16.5px] leading-relaxed text-ink-2">
              A seat that someone could no longer use is now yours, on a ticket issued in your own
              name. {station(train.fromCode).name} to {station(train.toCode).name}.
            </p>
          </div>
        </div>

        <TicketStub
          train={train}
          ticket={ticket}
          footer={
            <div className="flex flex-col divide-y divide-line">
              <LineItem label={t('Standard fare')} value={rupees(ticket.standardFare)} />
              <LineItem
                label={t('Reallocation amount')}
                value={`+ ${rupees(ticket.reallocationAmount)}`}
              />
              <LineItem label="Paid" value={rupees(ticket.total)} emphasis />
            </div>
          }
        />

        <Card padding="md" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-bold">{t('Simulated settlement receipt')}</h2>
            <DemoNote>{t('Prototype evidence')}</DemoNote>
          </div>
          <div className="flex flex-col divide-y divide-line">
            <LineItem label={t('Inventory record')} value={ticket.seatId.toUpperCase()} />
            <LineItem label={t('Exclusive hold')} value="Validated" tone="brand" />
            <LineItem label={t('Ticket reissue')} value={`PNR ${ticket.pnr}`} />
            <LineItem label={t('Linked fare recovery')} value="Settled" emphasis tone="brand" />
          </div>
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            {t(
              'These state transitions work in the prototype. Official ticket reissue and real settlement require an authorised railway integration.',
            )}
          </p>
        </Card>
      </FlowBody>

      <StickyActions>
        <ButtonLink to="/trips" size="lg" full>
          {t('View ticket in My trips')}
          <ArrowRight size={19} />
        </ButtonLink>
        <Link
          to="/"
          className="py-2 text-center text-[15px] font-semibold text-ink-2 no-underline hover:text-ink"
        >
          {t('Back to home')}
        </Link>
      </StickyActions>
    </FlowPage>
  )
}

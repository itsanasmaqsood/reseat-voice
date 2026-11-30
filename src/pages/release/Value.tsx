import { useState } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { useApp, useNow } from '../../state/AppState'
import { rupees, handBackOutcome } from '../../domain/pricing'
import { newPilotBudget, quote } from '../../domain/ledger'
import { formatPaise, rupeesToPaise } from '../../domain/money'
import {
  Button,
  Card,
  DemoNote,
  Col,
  FlowPage,
  LineItem,
  Money,
  StepAction,
  StepGrid,
  StepHead,
} from '../../components/ui'
import { Alert as AlertIcon, ArrowRight, Check, Shield } from '../../components/icons'
import { ReleaseProgress, useReleaseGuard } from './shared'

/**
 * Step 3 — what handing the seat over is worth.
 *
 * The screen is built around one promise: listing costs nothing. The ticket is
 * not cancelled and not altered while it sits on the list, so the passenger is
 * comparing "what cancelling pays me today" against "my full fare back", with
 * no third outcome where they end up worse off for having tried.
 *
 * It is stated once, as two numbers side by side, because that is the form the
 * eye reads fastest. An earlier version repeated it as a sentence, then again
 * as a guarantee panel, then again in an alert — four hundred pixels spent
 * saying what the two cards already show, which pushed the button that acts on
 * the promise off the screen. If the comparison does not land, prose will not
 * rescue it.
 */
export function Value() {
  const t = useT()
  const ok = useReleaseGuard('verified')
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()
  const now = useNow()
  const [releasing, setReleasing] = useState(false)

  const ticket = state.release.ticket
  if (!ok || !ticket) return null

  const outcome = handBackOutcome({
    fare: ticket.fare,
    klass: ticket.klass,
    quota: ticket.quota,
    msToDeparture: ticket.departsAt - now,
  })

  /**
   * The same figures, split by who actually pays them.
   *
   * `outcome.best` is one number and a person reading it cannot tell that
   * part of it is an existing entitlement and part of it is a proposal. The
   * quote separates them and refuses to offer the second half when there is
   * nothing to fund it with, which is the whole point of the ledger.
   *
   * The recipient is assumed to be someone already holding a ticket on this
   * train — a waitlisted passenger moving up — because that is the common
   * case and the one where no new fare is collected.
   */
  const funding = quote({
    fare: rupeesToPaise(ticket.fare),
    ordinaryRefund: rupeesToPaise(outcome.guaranteed),
    recipientAlreadyPaid: true,
    budget: newPilotBudget(rupeesToPaise(50000)),
  })

  function release() {
    setReleasing(true)
    window.setTimeout(() => {
      dispatch({ type: 'RELEASE_COMMIT', now: Date.now() })
      navigate('/release/confirm')
    }, 700)
  }

  return (
    <FlowPage fit>
      <StepHead
        progress={<ReleaseProgress current={3} />}
        eyebrow="Step 4"
        title={t('What you get')}
      />

      {/* Eight and four. This is a decision screen, so the two numbers being
          decided between and the arithmetic under them stay in one column and
          read top to bottom, with the button at the end of that reasoning. The
          conditions are what you check before pressing it, not part of the
          comparison, so they sit alongside rather than interrupting. */}
      <StepGrid>
        <Col span={7}>
      {/* The comparison — the whole argument of this screen, in two numbers.
          Side by side at every width: stacked, they read as two facts one after
          the other rather than as a choice between them. */}
      <div className="grid grid-cols-2 gap-3">
        <Card
          padding="md"
          tone={outcome.statutory.isTotalLoss ? 'danger' : 'plain'}
          className="flex flex-col gap-1.5"
        >
          <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-ink-3">
            {t('If you cancel')}
          </span>
          <Money
            // ₹0, not the word. Beside '₹1,100' in the next card, a number is
            // compared instantly and a word has to be translated first.
            value={rupees(outcome.guaranteed)}
            size="lg"
            tone={outcome.statutory.isTotalLoss ? 'danger' : 'ink'}
          />
          <p className="text-[13px] leading-snug text-ink-2">{outcome.statutory.reason}</p>
        </Card>

        <Card padding="md" tone="brand" className="flex flex-col gap-1.5">
          <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-brand-deep/70">
            {t('If someone takes it')}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[14px] font-semibold text-brand-deep">up to</span>
            <Money value={rupees(outcome.best)} size="lg" tone="brand" />
          </div>
          <p className="text-[13px] leading-snug text-brand-deep/80">
            {t('Refunded the moment the name is changed.')}
          </p>
        </Card>
      </div>



          <StepAction>
            <Button size="lg" full onClick={release} disabled={releasing}>
              {releasing ? (
                'Releasing…'
              ) : (
                <>
                  {t('Offer my seat')}
                  <ArrowRight size={19} />
                </>
              )}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-center text-[13px] text-ink-3">
              <Check size={15} className="text-brand" />
              {t('Nothing is charged to you at any point')}
            </p>
          </StepAction>
        </Col>

        <Col span={5} className="flex flex-col gap-4">
      {/* The breakdown — kept, because it is data rather than a restatement. */}
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <h2 className="text-[15px] font-bold">{t('How that is worked out')}</h2>
          <DemoNote />
        </div>

        <div className="mt-2.5 flex flex-col divide-y divide-line">
          <LineItem label={t('Fare you paid')} value={rupees(ticket.fare)} />
          {/* Two lines, not one. A single 'full fare' figure cannot say that
              half of it is what the rules already owe and half is a proposal
              somebody has to fund. */}
          <LineItem
            label={t('Ordinary refund')}
            hint={t('What the published rules already owe you')}
            value={formatPaise(funding.ordinaryRefund)}
          />
          {funding.pilotBenefit > 0 ? (
            <LineItem
              label={t('Pilot benefit')}
              hint={t('From a named, fictional pilot fund — reserved before it is offered. The passenger taking this berth already holds a ticket, so no new fare is collected.')}
              value={formatPaise(funding.pilotBenefit)}
            />
          ) : (
            <LineItem
              label={t('Pilot benefit')}
              hint={t('The pilot fund cannot cover this right now, so it is not offered.')}
              value={formatPaise(0)}
              tone="muted"
            />
          )}
          <LineItem
            label={t('If someone takes it')}
            hint={
              funding.isFullFare
                ? t('Your full fare, nothing deducted')
                : t('The ordinary refund alone. No full-fare claim is made.')
            }
            value={formatPaise(funding.total)}
            emphasis
            tone="brand"
          />

        </div>


      </Card>
          <Card padding="md" className="flex flex-col gap-3">
            <h2 className="text-[14px] font-bold">{t('Before you do')}</h2>
            <p className="flex items-start gap-2.5 text-[14px] leading-snug text-brand-deep">
              <Shield size={18} className="mt-px shrink-0 text-brand" />
              <span>
                {t('Asking costs you nothing, and you can pull the request while the railway has not answered. Once it acknowledges, the berth has left you — even if nobody takes it.')}
              </span>
            </p>
            <p className="flex items-start gap-2.5 text-[14px] leading-snug text-accent-deep">
              <AlertIcon size={18} className="mt-px shrink-0" />
              <span>{t('Once somebody takes it, the change is final.')}</span>
            </p>
          </Card>
        </Col>
      </StepGrid>
    </FlowPage>
  )
}

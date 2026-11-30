import { useState } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { useApp } from '../../state/AppState'
import { findTrain } from '../../domain/catalog'
import { CLASS_NAME } from '../../domain/refundRules'
import { rupees } from '../../domain/pricing'
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  DemoNote,
  FlowBody,
  FlowPage,
  Money,
  PageTitle,
  StickyActions,
  cx,
} from '../../components/ui'
import { ArrowLeft, Check, Shield, Wallet } from '../../components/icons'
import { ArtTile } from '../../components/ArtTile'
import { FindProgress, useFindGuard, useSelectedSeat } from './shared'

type Method = 'upi' | 'card' | 'netbanking'

const METHODS: Array<{ id: Method; label: string; detail: string }> = [
  { id: 'upi', label: 'UPI', detail: 'Pay from any UPI app' },
  { id: 'card', label: 'Card', detail: 'Debit or credit card' },
  { id: 'netbanking', label: 'Net banking', detail: 'All major banks' },
]

/**
 * Step 5 — payment.
 *
 * Simulated, and says so in three places, because a convincing payment screen
 * in a prototype is exactly where someone could be misled. The summary stays
 * visible above the button so the amount is never off-screen when it is
 * confirmed.
 */
export function Payment() {
  const t = useT()
  const ok = useFindGuard('passenger')
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()
  const seat = useSelectedSeat()
  const [method, setMethod] = useState<Method>('upi')
  const [paying, setPaying] = useState(false)
  const [failed, setFailed] = useState(false)

  if (!ok || !seat) return null
  const train = findTrain(seat.trainId)
  const passenger = state.find.passenger
  if (!train || !passenger) return null
  const selectedSeatId = seat.id

  function pay() {
    setPaying(true)
    window.setTimeout(() => {
      dispatch({ type: 'FIND_PAY', now: Date.now() })
      navigate('/find/success')
    }, 1100)
  }

  function simulateFailure() {
    dispatch({ type: 'RELEASE_HOLD', seatId: selectedSeatId })
    setFailed(true)
  }

  return (
    <FlowPage fit>
      <FindProgress current={4} />

      <PageTitle
        art={<ArtTile src="./art/step-pay.png" icon={<Wallet size={17} />} tone="brand" size="tiny" />}
        eyebrow="Step 5"
        title="Payment"
      />

      <FlowBody>

      {/* The full breakdown was on the screen before this one, unchanged since.
          Repeating it here cost 320px — most of the room this step has — to tell
          the passenger something they had just read and agreed to. What a
          payment screen owes them is the amount and what it is for, on one
          line, next to the thing they are about to press. */}
      <Card padding="md" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex min-w-0 flex-col">
          <span className="text-[13px] font-semibold text-ink-3">
            {train.fromCode} → {train.toCode} · {CLASS_NAME[seat.klass]} · {seat.coach} ·{' '}
            {seat.berth}
          </span>
          <span className="text-[15px] font-bold text-ink">{passenger.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <DemoNote />
          <Money value={rupees(seat.price)} size="md" />
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <h2 className="text-[16px] font-bold">{t('Payment method')}</h2>
        <div role="radiogroup" aria-label={t('Payment method')} className="flex flex-col gap-2.5">
          {METHODS.map((m) => {
            const active = m.id === method
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setMethod(m.id)}
                disabled={paying}
                className={cx(
                  'flex items-center gap-3.5 rounded-lg border bg-surface px-4 py-4 text-left transition-colors',
                  active ? 'border-brand bg-brand-soft' : 'border-line-2 hover:border-ink-4',
                )}
              >
                <span
                  className={cx(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                    active ? 'border-brand bg-brand text-white' : 'border-line-2',
                  )}
                >
                  {active ? <Check size={12} /> : null}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[15.5px] font-bold text-ink">{t(m.label)}</span>
                  <span className="text-[13px] text-ink-3">{t(m.detail)}</span>
                </span>
                <Wallet size={19} className="ml-auto shrink-0 text-ink-4" />
              </button>
            )
          })}
        </div>
      </div>

      {failed ? (
        <Alert tone="error" title={t('Demo payment declined')}>
          Nothing was charged. Your hold was released immediately, so the berth is available to
          other passengers instead of becoming stranded in checkout.
        </Alert>
      ) : (
        <Alert tone="warning" title={t('No money is taken')}>
          This screen is a simulation. No payment method is contacted, no card or UPI details are
          requested, and nothing is charged.
        </Alert>
      )}

      {!failed ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas-2 px-4 py-3">
          <DemoNote>{t('Failure-safety demo')}</DemoNote>
          <Button variant="secondary" size="sm" onClick={simulateFailure} disabled={paying}>
            {t('Simulate declined payment')}
          </Button>
        </div>
      ) : null}

      </FlowBody>

      <StickyActions>
        {failed ? (
          <ButtonLink to="/find/results" size="lg" full>
            {t('Choose an available berth')}
          </ButtonLink>
        ) : null}
        <Button size="lg" full onClick={pay} disabled={paying || failed}>
          {paying ? (
            'Processing…'
          ) : (
            <>
              <Shield size={18} />
              Pay {rupees(seat.price)} &amp; get ticket
            </>
          )}
        </Button>
        {!paying && !failed ? (
          <ButtonLink to="/find/passenger" variant="ghost" full>
            <ArrowLeft size={16} />
            {t('Back')}
          </ButtonLink>
        ) : null}
      </StickyActions>
    </FlowPage>
  )
}

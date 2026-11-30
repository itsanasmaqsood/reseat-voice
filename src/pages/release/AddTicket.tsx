import { useState } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { useApp, useNow } from '../../state/AppState'
import { demoPnrs, lookupPnr } from '../../domain/tickets'
import {
  Alert,
  Button,
  Card,
  DemoNote,
  Field,
  Col,
  FlowPage,
  StepAction,
  StepGrid,
  StepHead,
  TextInput,
  cx,
} from '../../components/ui'
import { ArrowRight, Ticket } from '../../components/icons'
import { ReleaseProgress } from './shared'

/**
 * Step 1 — find the booking.
 *
 * The whole screen is one field and one button. A passenger arriving here has
 * already had bad news today; this is not the place for options.
 */
export function AddTicket() {
  const t = useT()
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()
  const [checking, setChecking] = useState(false)
  // A ticking clock rather than Date.now() in the body: the notes beside each
  // demo PNR are derived from time-to-departure and must not shift mid-render.
  const now = useNow(60_000)

  const value = state.release.pnrInput
  const error = state.release.error
  const canSubmit = value.replace(/\s/g, '').length === 10 && !checking

  function check(pnr: string) {
    setChecking(true)
    dispatch({ type: 'RELEASE_SET_PNR', value: pnr })

    // A deliberate beat. The verification is instant, but a result that appears
    // with no elapsed time reads as "it didn't actually check".
    window.setTimeout(() => {
      const result = lookupPnr(pnr, Date.now())
      setChecking(false)

      // A ticket can only sit in the pool once. Withdrawing puts it back within
      // reach of this screen, so without this a passenger could list the same
      // berth twice and two people would be offered one seat.
      const live = state.releases.find((r) => r.ticket.pnr === pnr && r.stage === 'RELEASED')
      if (live) {
        dispatch({
          type: 'RELEASE_FAILED',
          error: {
            ok: false,
            code: 'ALREADY_LISTED',
            title: 'This ticket is already listed',
            detail: `Reference ${live.reference} is waiting for a taker. Take it off the list first if you want to start again.`,
          },
        })
        return
      }

      if (result.ok) {
        dispatch({ type: 'RELEASE_FOUND', ticket: result.ticket })
        navigate('/release/verify')
      } else {
        dispatch({ type: 'RELEASE_FAILED', error: result })
      }
    }, 850)
  }

  return (
    <FlowPage>
      <StepHead
        progress={<ReleaseProgress current={0} />}
        eyebrow={t('Hand back a seat')}
        title={t('Which ticket can’t you use?')}
        lead={t('Enter the booking reference printed on it, or pick one of the demo bookings.')}
      />

      {/* Seven and five. The reference is the question, so it leads and carries
          the button; the demo bookings are the other way of answering the same
          question, so they sit beside it under a heading that says so, rather
          than below it where they read as an afterthought. */}
      <StepGrid>
        <Col span={7}>
      <Card padding="md" className="relative overflow-hidden">
        {checking ? <span className="r-scan absolute inset-0" aria-hidden="true" /> : null}
        <div className="relative flex flex-col gap-5">
          <Field
            label={t('PNR number')}
            htmlFor="pnr"
            hint={t('Ten digits, printed on your ticket.')}
            error={error ? error.title : undefined}
          >
            <TextInput
              id="pnr"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              placeholder="4527891023"
              value={value}
              invalid={Boolean(error)}
              disabled={checking}
              onChange={(e) =>
                dispatch({
                  type: 'RELEASE_SET_PNR',
                  value: e.target.value.replace(/[^\d]/g, '').slice(0, 10),
                })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canSubmit) check(value)
              }}
              className="tnum tracking-[0.14em]"
            />
          </Field>

          {error ? (
            <Alert tone="error" title={error.title}>
              {error.detail}
            </Alert>
          ) : null}
        </div>
      </Card>

          <StepAction>
        <Button size="lg" full disabled={!canSubmit} onClick={() => check(value)}>
          {checking ? t('Checking ticket…') : t('Check ticket')}
          {!checking ? <ArrowRight size={19} /> : null}
        </Button>
          </StepAction>
        </Col>

        <Col span={5}>
          <DemoPnrs
            now={now}
            onPick={(pnr) => {
              dispatch({ type: 'RELEASE_SET_PNR', value: pnr })
              check(pnr)
            }}
            disabled={checking}
            active={value}
          />
        </Col>
      </StepGrid>
    </FlowPage>
  )
}

/**
 * The demo bookings, offered rather than hidden.
 *
 * An evaluator with no valid PNR would otherwise hit a dead end on the first
 * screen, and each of these deliberately exercises a different outcome.
 */
function DemoPnrs({
  onPick,
  disabled,
  active,
  now,
}: {
  onPick: (pnr: string) => void
  disabled: boolean
  active: string
  now: number
}) {
  const t = useT()
  return (
    <Card padding="md" tone="quiet">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="flex items-center gap-2 whitespace-nowrap text-[13px] font-bold uppercase tracking-[0.08em] text-ink-3">
          <Ticket size={16} />
          {t('Try a demo booking')}
        </span>
        {/* The badge wraps to its own line on a phone, and "synthetic data" is
            already the plain reading of a list headed "try a demo booking". */}
        <span className="hidden sm:block">
          <DemoNote>{t('Synthetic data')}</DemoNote>
        </span>
      </div>
      {/* Two columns rather than four stacked rows. The list is a convenience,
          not the question on this screen, and four full-width rows cost enough
          height to push the button below the fold. */}
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:mt-3">
        {demoPnrs(now).map((d) => (
          <li key={d.pnr}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(d.pnr)}
              className={cx(
                'flex h-full w-full items-center justify-between gap-3 rounded-md border bg-surface px-3 py-1.5 text-left transition-colors sm:px-3.5 sm:py-2.5',
                'disabled:opacity-50',
                active === d.pnr
                  ? 'border-brand bg-brand-soft'
                  : 'border-line hover:border-ink-4',
              )}
            >
              <span className="min-w-0">
                <span className="tnum block text-[13.5px] font-bold tracking-[0.04em] text-ink sm:text-[14px]">
                  {d.pnr}
                </span>
                {/* The note is the reason to pick one booking over another, so
                    it keeps its own line rather than being truncated. */}
                <span className="mt-0.5 block text-[12px] leading-snug text-ink-3">
                  {t(d.note)}
                </span>
              </span>
              <ArrowRight size={16} className="hidden shrink-0 text-ink-4 sm:block" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

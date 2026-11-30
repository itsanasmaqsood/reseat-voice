import { useEffect, useRef, useState } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { useApp } from '../../state/AppState'
import { maskName } from '../../domain/tickets'
import {
  Alert,
  Button,
  Card,
  DemoNote,
  Col,
  FlowPage,
  StepAction,
  StepGrid,
  StepHead,
  cx,
} from '../../components/ui'
import { ArrowRight, Check, Shield } from '../../components/icons'
import { ReleaseProgress, useReleaseGuard } from './shared'

/**
 * Step 3 — prove the booking is yours.
 *
 * This is the step that keeps the whole idea honest: without it, anyone with a
 * PNR number could hand back somebody else's seat. It is simulated here, but it
 * is not decoration — the product does not work without it.
 *
 * Four large boxes rather than one field, because a six-digit string in a text
 * input is the classic place where an older user gives up.
 */

/** The code the fake SMS "contains". Shown on screen; nothing is ever sent. */
const DEMO_CODE = '4729'

export function Otp() {
  const t = useT()
  const ok = useReleaseGuard('ticket')
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()

  // Empty on arrival. Pre-filling it looked helpful and was not: the screen
  // then showed a verification that had already happened, so there was nothing
  // to verify and no reason for the step to exist. The shortcut is the button
  // under the boxes — the passenger chooses to skip the typing, rather than
  // finding the step already skipped.
  const [digits, setDigits] = useState<string[]>(['', '', '', ''])
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const boxes = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    boxes.current[0]?.focus()
  }, [])

  const ticket = state.release.ticket
  if (!ok || !ticket) return null

  const code = digits.join('')
  const complete = code.length === 4

  function setDigit(i: number, value: string) {
    const v = value.replace(/\D/g, '').slice(-1)
    setError(null)
    setDigits((prev) => {
      const next = [...prev]
      next[i] = v
      return next
    })
    if (v && i < 3) boxes.current[i + 1]?.focus()
  }

  function onKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) boxes.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) boxes.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 3) boxes.current[i + 1]?.focus()
  }

  /** Pasting the whole code is how most people actually enter an OTP. */
  function onPaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    if (!text) return
    e.preventDefault()
    const next = ['', '', '', '']
    for (let i = 0; i < text.length; i += 1) next[i] = text[i]
    setDigits(next)
    setError(null)
    boxes.current[Math.min(text.length, 3)]?.focus()
  }

  function verify() {
    if (!complete) return
    setChecking(true)
    window.setTimeout(() => {
      setChecking(false)
      if (code !== DEMO_CODE) {
        setError(`That code is not right. For this prototype the code is ${DEMO_CODE}.`)
        setDigits(['', '', '', ''])
        boxes.current[0]?.focus()
        return
      }
      dispatch({ type: 'RELEASE_OTP_OK' })
      navigate('/release/value')
    }, 650)
  }

  return (
    <FlowPage>
      <StepHead
        progress={<ReleaseProgress current={2} />}
        eyebrow="Step 3"
        title={t('Confirm it’s you')}
        lead={`Nothing was really sent. In the real thing a 4-digit code would go to the mobile number on the booking, for ${maskName(
          ticket.passengerName,
        )}.`}
      />

      {/* The code is the entire question, so it takes the wider column and
          carries the button. Why the step exists at all is worth saying, but it
          is something to glance at rather than work through, so it sits beside
          the field instead of under it. */}
      <StepGrid>
        <Col span={7}>
          <Card padding="lg" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span className="text-[14px] font-bold">{t('Enter the code')}</span>
          <DemoNote>Code is {DEMO_CODE}</DemoNote>
        </div>

        <div className="flex justify-center gap-3" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                boxes.current[i] = el
              }}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              disabled={checking}
              aria-label={`Digit ${i + 1} of 4`}
              aria-invalid={Boolean(error)}
              className={cx(
                'tnum h-[68px] w-[60px] rounded-md border-2 bg-surface text-center',
                'text-[28px] font-bold text-ink transition-colors',
                'focus:border-brand focus:outline-none',
                error ? 'border-danger' : d ? 'border-brand' : 'border-line-2',
              )}
            />
          ))}
        </div>

        {error ? (
          <Alert tone="error" title={t('Wrong code')}>
            {error}
          </Alert>
        ) : null}

        {/* Always available, including after a failure — hiding the way out of
            an error is how a demo becomes a dead end. */}
        <button
          type="button"
          onClick={() => {
            setDigits(DEMO_CODE.split(''))
            setError(null)
            boxes.current[3]?.focus()
          }}
          className="mx-auto text-[14px] font-semibold text-brand underline underline-offset-4"
        >
              {t('Fill the code for me')}
            </button>
          </Card>

          <StepAction>
            <Button size="lg" full disabled={!complete || checking} onClick={verify}>
              {checking ? (
                'Checking…'
              ) : (
                <>
                  {t('Verify and continue')}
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

        <Col span={5}>
          <div className="flex gap-3.5 rounded-lg border border-sky-line bg-sky-soft p-5">
            <span className="mt-0.5 shrink-0 text-sky-deep">
              <Shield size={22} />
            </span>
            <p className="text-[14.5px] leading-relaxed text-ink-2">
              {t('This step is what stops anyone with a PNR number handing back someone else’s seat. Here it is simulated — no message is sent and no real number is used.')}
            </p>
          </div>
        </Col>
      </StepGrid>
    </FlowPage>
  )
}

import { useEffect } from 'react'
import { useRouter } from '../../lib/router'
import { useApp } from '../../state/AppState'
import { Stepper } from '../../components/ui'

/** The five steps, named once. */
export const RELEASE_STEPS = [
  'Your ticket',
  'Check details',
  'Confirm it’s you',
  'What you get',
]

export function ReleaseProgress({ current }: { current: number }) {
  return <Stepper steps={RELEASE_STEPS} current={current} />
}

/**
 * Send the user back to the start if they deep-link into the middle of a flow
 * with nothing in hand.
 *
 * Hash URLs are copyable and people reload them, so every step past the first
 * has to survive being opened cold.
 */
export function useReleaseGuard(requires: 'ticket' | 'verified' | 'record') {
  const { state } = useApp()
  const { navigate } = useRouter()

  const hasTicket = Boolean(state.release.ticket)
  const verified = Boolean(state.release.otpVerified)

  const ok =
    requires === 'ticket'
      ? hasTicket
      : requires === 'verified'
        ? hasTicket && verified
        : Boolean(state.release.recordId)

  useEffect(() => {
    if (ok) return
    // An unverified ticket goes back to the code screen, not to the start —
    // re-entering a PNR you already looked up is pure friction.
    if (requires === 'verified' && hasTicket) navigate('/release/otp', { replace: true })
    else navigate('/release', { replace: true })
  }, [ok, requires, hasTicket, navigate])

  return ok
}

/**
 * The release a screen is talking about.
 *
 * A reference from the URL wins, so reopening an older release from My trips
 * shows that one rather than whichever was released most recently.
 */
export function useCurrentRelease(reference?: string) {
  const { state } = useApp()
  if (reference) {
    const byRef = state.releases.find((r) => r.reference === reference)
    if (byRef) return byRef
  }
  return state.releases.find((r) => r.id === state.release.recordId)
}

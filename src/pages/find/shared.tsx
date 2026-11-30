import { useEffect } from 'react'
import { useRouter } from '../../lib/router'
import { useApp } from '../../state/AppState'
import { Stepper } from '../../components/ui'

export const FIND_STEPS = [
  'Search',
  'Choose a seat',
  'Review',
  'Passenger',
  'Payment',
  'Ticket',
]

export function FindProgress({ current }: { current: number }) {
  return <Stepper steps={FIND_STEPS} current={current} />
}

/**
 * Guard a step against being opened without the state it needs.
 *
 * Each requirement falls back to the earliest screen that can produce it, so a
 * reloaded deep link lands somewhere sensible rather than on a blank page.
 */
export function useFindGuard(requires: 'seat' | 'passenger' | 'issued') {
  const { state } = useApp()
  const { navigate } = useRouter()

  const seat = state.pool.find((s) => s.id === state.find.selectedSeatId)
  const hasSeat = Boolean(seat)
  const hasPassenger = Boolean(state.find.passenger)
  const hasIssued = Boolean(state.find.issuedPnr)

  const ok =
    requires === 'seat' ? hasSeat : requires === 'passenger' ? hasSeat && hasPassenger : hasIssued

  useEffect(() => {
    if (ok) return
    if (requires === 'issued') navigate('/find', { replace: true })
    else if (!hasSeat) navigate('/find/results', { replace: true })
    else navigate('/find/passenger', { replace: true })
  }, [ok, hasSeat, requires, navigate])

  return ok
}

export function useSelectedSeat() {
  const { state } = useApp()
  return state.pool.find((s) => s.id === state.find.selectedSeatId)
}

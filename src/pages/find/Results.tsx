import { useEffect, useState } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { heldByOther, useApp, useNow } from '../../state/AppState'
import { searchTrains, station } from '../../domain/catalog'
import { CLASS_NAME } from '../../domain/refundRules'
import { rupees } from '../../domain/pricing'
import { countdown, mmss, relativeDay, shortDate } from '../../domain/time'
import type { ReleasedSeat, SearchResult } from '../../domain/types'
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  DemoNote,
  Divider,
  EmptyState,
  FlowBody,
  FlowPage,
  Money,
  Skeleton,
  cx,
} from '../../components/ui'
import {
  AvailabilityTag,
  JourneyLine,
  ReleasedBadge,
  TrainIdentity,
} from '../../components/travel'
import { ArrowLeft, ArrowRight, Chevron, Search as SearchIcon, Seat } from '../../components/icons'
import { ArtTile } from '../../components/ArtTile'
import { FindProgress } from './shared'

/**
 * Step 2 — what is available.
 *
 * Freed seats lead, because they are the reason to be here. Regular
 * availability is shown underneath as context, not as a competing offer: this
 * product does not sell ordinary tickets, and pretending otherwise would put a
 * dead button on every row.
 */
export function Results() {
  const t = useT()
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()
  const now = useNow(30_000)
  const [loading, setLoading] = useState(true)

  const q = state.find.query
  const searchKey = `${q.fromCode}-${q.toCode}-${q.date}`
  const [shownKey, setShownKey] = useState(searchKey)

  // Reset during render, the way React documents resetting state on a changed
  // input. Doing it in an effect would render the old results for a frame first.
  if (shownKey !== searchKey) {
    setShownKey(searchKey)
    setLoading(true)
  }

  useEffect(() => {
    if (!loading) return
    const id = window.setTimeout(() => setLoading(false), 650)
    return () => window.clearTimeout(id)
  }, [loading])

  const [taken, setTaken] = useState<string | null>(null)

  const results = searchTrains(q, state.pool, now)
  const releasedCount = results.reduce((n, r) => n + r.released.length, 0)

  // Cleared as soon as the pool changes, so the message cannot outlive the
  // situation that caused it.
  useEffect(() => {
    if (taken) setTaken(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pool])

  function choose(seat: ReleasedSeat) {
    // Check before navigating. The reducer refuses a held berth too, but a
    // silent refusal that leaves you on the same screen reads as a broken
    // button rather than as somebody else getting there first.
    if (heldByOther(seat, Date.now())) {
      setTaken(seat.id)
      return
    }
    dispatch({ type: 'FIND_SELECT_SEAT', seatId: seat.id, now: Date.now() })
    navigate('/find/ticket')
  }

  return (
    <FlowPage fit>
      <FindProgress current={1} />

      {taken ? (
        <Alert tone="warning" title={t('Somebody else is booking that berth')}>
          {t('It was opened moments before you tapped it, and one berth cannot go to two people. It comes back automatically if they do not finish.')}
          <span className="mt-1.5 block text-[12.5px] text-ink-3">
            {t('In this prototype that check runs across tabs in this browser only. A real deployment needs a shared server to make it hold across devices.')}
          </span>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="display text-[26px] leading-tight sm:text-[32px]">
            {t(station(q.fromCode).city)} → {t(station(q.toCode).city)}
          </h1>
          <p className="text-[14.5px] text-ink-2">
            {relativeDay(q.date)} · {shortDate(q.date)} · {q.passengers}{' '}
            {q.passengers === 1 ? 'passenger' : 'passengers'}
          </p>
        </div>
        <ButtonLink to="/find" variant="secondary" size="sm">
          <ArrowLeft size={16} />
          {t('Change search')}
        </ButtonLink>
      </div>

      {/* Only the results scroll. The route and the way back stay on screen, so
          a passenger three trains down still knows what they searched for. */}
      <FlowBody className="lg:!block">
        {loading ? (
          <LoadingList />
        ) : results.length === 0 ? (
          <EmptyState
            icon={<ArtTile src="./art/state-empty.png" icon={<SearchIcon size={34} />} tone="sky" size="lg" className="bg-transparent" />}
            title={t('No demo trains on this route')}
            action={
              <ButtonLink to="/find" variant="secondary">
                {t('Change search')}
              </ButtonLink>
            }
          >
            This prototype only carries a handful of routes. Pick one of the suggested routes on the
            search screen — Delhi to Mumbai has the most freed seats.
          </EmptyState>
        ) : (
          <>
            {releasedCount === 0 ? (
              <Alert tone="info" title={t('No freed seats on this date yet')}>
                Berths appear here the moment another passenger releases one. You can create one
                yourself from the release flow and it will show up in this list.
              </Alert>
            ) : (
              <p className="text-[14.5px] text-ink-2">
                <span className="font-bold text-ink">{releasedCount}</span>{' '}
                {t(releasedCount === 1 ? 'released berth' : 'released berths')} {t('across')}{' '}
                {results.length} {t(results.length === 1 ? 'train' : 'trains')}.
              </p>
            )}

            {/* Across the width, not down the page. Five trains stacked in one
                column ran 970px past the bottom of the screen; the same five in
                a grid fit inside it, and comparing trains is easier side by
                side than by scrolling between them. */}
            <div className="r-stagger grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {results.map((r) => (
                <TrainResult key={r.train.id} result={r} now={now} onChoose={choose} />
              ))}
            </div>
          </>
        )}
      </FlowBody>
    </FlowPage>
  )
}

function TrainResult({
  result,
  now,
  onChoose,
}: {
  result: SearchResult
  now: number
  onChoose: (seat: ReleasedSeat) => void
}) {
  const t = useT()
  const { train, departsAt, arrivesAt, released } = result
  const hasReleased = released.length > 0
  const timeLeft = countdown(departsAt - now)
  const [open, setOpen] = useState(false)

  const cheapest = hasReleased
    ? released.reduce((low, s) => (s.price < low.price ? s : low), released[0])
    : null

  return (
    <Card padding="none" className={cx('overflow-hidden', hasReleased && 'border-accent-line')}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-canvas-2 px-5 py-3">
        <TrainIdentity train={train} />
        {hasReleased ? <ReleasedBadge /> : null}
      </div>

      <div className="flex flex-col gap-4 p-5">
        <JourneyLine
          fromCode={train.fromCode}
          toCode={train.toCode}
          departsAt={departsAt}
          arrivesAt={arrivesAt}
          durationMinute={train.durationMinute}
        />
        {timeLeft ? (
          <p className="text-[13px] text-ink-3">{t('Departs in')} {timeLeft}</p>
        ) : null}

        {/* Collapsed by default, and every card the same height because of it.
            Expanded, one of these runs to 500px, so three of them stacked put
            the third train a scroll and a half below the fold — which is a poor
            way to present a choice between three trains. Closed, the card says
            what it has and what it costs; open, it shows the berths. */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={cx(
            'flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors',
            hasReleased
              ? 'border-accent-line bg-accent-soft hover:border-accent'
              : 'border-line bg-canvas-2 hover:border-ink-4',
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <Seat size={16} className={hasReleased ? 'text-accent-deep' : 'text-ink-3'} />
            <span
              className={cx(
                'text-[13.5px] font-bold',
                hasReleased ? 'text-accent-deep' : 'text-ink-2',
              )}
            >
              {hasReleased
                ? `${released.length} ${t(released.length === 1 ? 'released berth' : 'released berths')}`
                : 'No released berths'}
            </span>
            {cheapest ? (
              <span className="tnum hidden text-[13px] text-ink-2 sm:inline">
                {t('from')} {rupees(cheapest.price)}
              </span>
            ) : null}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-ink-3">
            {open ? t('Hide') : t('View')}
            <Chevron
              size={16}
              className={cx('transition-transform duration-200', open && 'rotate-180')}
            />
          </span>
        </button>

        {open && hasReleased ? (
          <div className="flex flex-col gap-2.5 rounded-lg border border-accent-line bg-accent-soft p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-deep">
                <Seat size={16} />
                {released.length} released {released.length === 1 ? 'berth' : 'berths'}
              </span>
              <DemoNote>{t('Example fares')}</DemoNote>
            </div>
            <ul className="flex flex-col gap-2">
              {released.map((seat) => (
                <li key={seat.id}>
                  <SeatRow seat={seat} onChoose={onChoose} now={now} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className={open ? '' : 'hidden'}>
          <Divider className="mb-3.5" />
          <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-ink-3">
            Regular booking system
          </p>
          <ul className="flex flex-col gap-2">
            {train.classes.map((c) => (
              <li
                key={c.klass}
                className="flex items-center justify-between gap-4 text-[14px]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="tnum rounded-xs bg-canvas-2 px-1.5 py-0.5 text-[12px] font-bold">
                    {c.klass}
                  </span>
                  <span className="truncate text-ink-3">{CLASS_NAME[c.klass]}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="tnum text-ink-2">{rupees(c.fare)}</span>
                  <AvailabilityTag availability={c.availability} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  )
}

function SeatRow({
  seat,
  onChoose,
  now,
}: {
  seat: ReleasedSeat
  onChoose: (seat: ReleasedSeat) => void
  now: number
}) {
  const t = useT()
  // Say it on the row, before the tap. Finding out a berth is gone after
  // committing to it is the version of this that feels broken.
  const held = heldByOther(seat, now)
  // Show the clock, not just the refusal. "Being booked" with no end to it
  // reads as gone for good; a berth that says it comes back in 4:12 is a
  // berth worth waiting on, and it makes the hold's honesty checkable.
  const holdLeft = held ? Math.max(0, (seat.heldUntil ?? 0) - now) : 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-accent-line/70 bg-surface px-3.5 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="tnum rounded-xs bg-canvas-2 px-1.5 py-0.5 text-[12px] font-bold">
            {seat.klass}
          </span>
          <span className="text-[14.5px] font-bold text-ink">
            {seat.coach} · {seat.berth}
          </span>
        </span>
        <span className="text-[12.5px] text-ink-3">
          {CLASS_NAME[seat.klass]} · standard fare {rupees(seat.originalFare)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <Money value={rupees(seat.price)} size="sm" />
          <div className="text-[11.5px] text-ink-3">{t('per passenger')}</div>
        </div>
        {held ? (
          <div className="flex flex-col items-end gap-0.5">
            <Button size="sm" variant="secondary" onClick={() => onChoose(seat)}>
              {t('Being booked')}
            </Button>
            <span className="tnum text-[11.5px] text-ink-3">
              {t('Free in')} {mmss(holdLeft)}
            </span>
          </div>
        ) : (
          <Button size="sm" onClick={() => onChoose(seat)}>
            {t('Select')}
            <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  )
}

function LoadingList() {
  const t = useT()
  return (
    <div className="flex flex-col gap-4" aria-live="polite" aria-busy="true">
      <span className="sr-only">{t('Searching for trains')}</span>
      {[0, 1, 2].map((i) => (
        <Card key={i} padding="lg" className="flex flex-col gap-4">
          <Skeleton className="h-4 w-48" />
          <div className="flex items-center gap-4">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-2 flex-1" />
            <Skeleton className="h-9 w-20" />
          </div>
          <Skeleton className="h-16 w-full" />
        </Card>
      ))}
    </div>
  )
}

import type { ReactNode } from 'react'
import { useT } from '../lib/i18n'
import type { Availability, CoachClass, IssuedTicket, Train } from '../domain/types'
import { CLASS_NAME } from '../domain/refundRules'
import { clockTime, dayOffset, duration, shortDate } from '../domain/time'
import { station } from '../domain/catalog'
import { Badge, cx } from './ui'
import { Train as TrainIcon } from './icons'

/**
 * Journey-shaped display pieces.
 *
 * Kept apart from ui.tsx because these know what a train is. The generic kit
 * should stay reusable for any product; this file is allowed to be specific.
 */

export function TrainIdentity({ train, muted = false }: { train: Train; muted?: boolean }) {
  const t = useT()
  return (
    <div className={cx('flex items-center gap-2', muted ? 'text-ink-3' : 'text-ink-2')}>
      <TrainIcon size={16} className="shrink-0 text-ink-3" />
      <span className="tnum text-[13.5px] font-bold">{train.number}</span>
      <span className="truncate text-[13.5px]">{t(train.name)}</span>
    </div>
  )
}

/**
 * Departure, duration, arrival.
 *
 * The times are the largest thing on the row because they are what a passenger
 * is actually scanning for. An overnight arrival gets a "+1" rather than a
 * second date, which is how a printed timetable does it.
 */
export function JourneyLine({
  fromCode,
  toCode,
  departsAt,
  arrivesAt,
  durationMinute,
  size = 'md',
}: {
  fromCode: string
  toCode: string
  departsAt: number
  arrivesAt: number
  durationMinute: number
  size?: 'sm' | 'md'
}) {
  const offset = dayOffset(departsAt, arrivesAt)
  const timeClass = size === 'sm' ? 'text-[18px]' : 'text-[24px]'

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <div className="shrink-0">
        <div className={cx('tnum font-bold leading-none tracking-[-0.02em]', timeClass)}>
          {clockTime(departsAt)}
        </div>
        <div className="mt-1 text-[13px] font-bold text-ink-2">{fromCode}</div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
        <span className="text-[11.5px] font-semibold whitespace-nowrap text-ink-3">
          {duration(durationMinute)}
        </span>
        <div className="flex w-full items-center gap-1.5">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-line-2" />
          <span className="h-px flex-1 bg-line-2" />
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-line-2" />
        </div>
      </div>

      <div className="shrink-0 text-right">
        <div className={cx('tnum font-bold leading-none tracking-[-0.02em]', timeClass)}>
          {clockTime(arrivesAt)}
          {offset > 0 ? (
            <sup className="ml-0.5 text-[11px] font-bold text-accent-deep">+{offset}</sup>
          ) : null}
        </div>
        <div className="mt-1 text-[13px] font-bold text-ink-2">{toCode}</div>
      </div>
    </div>
  )
}

export function RouteLabel({ fromCode, toCode }: { fromCode: string; toCode: string }) {
  return (
    <span className="text-[14px] text-ink-2">
      {station(fromCode).name} <span className="text-ink-4">→</span> {station(toCode).name}
    </span>
  )
}

export function ClassTag({ klass }: { klass: CoachClass }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="tnum rounded-xs bg-canvas-2 px-1.5 py-0.5 text-[12px] font-bold text-ink">
        {klass}
      </span>
      <span className="text-[13px] text-ink-3">{CLASS_NAME[klass]}</span>
    </span>
  )
}

/**
 * Availability, written the way a passenger would say it.
 *
 * Every state carries a word, never a bare colour — "WL 47" reads the same in
 * greyscale as it does in red.
 */
export function AvailabilityTag({ availability }: { availability: Availability }) {
  const t = useT()
  switch (availability.kind) {
    case 'AVAILABLE':
      return (
        <span className="text-[14px] font-bold text-brand">
          {availability.seats} available
        </span>
      )
    case 'RAC':
      return (
        <span className="tnum text-[14px] font-bold text-accent-deep">RAC {availability.position}</span>
      )
    case 'WAITLIST':
      return (
        <span className="tnum text-[14px] font-bold text-danger">
          Waitlist {availability.position}
        </span>
      )
    case 'SOLDOUT':
      return <span className="text-[14px] font-bold text-ink-3">{t('Sold out')}</span>
  }
}

export function ReleasedBadge() {
  const t = useT()
  return <Badge tone="accent">{t('Freed seat')}</Badge>
}

/**
 * A ticket that looks like a ticket.
 *
 * The perforation and the stub are not decoration: they tell a first-time user
 * that the thing on screen is the same kind of object as the paper they are
 * used to, which is most of what "trustworthy" means here.
 */
export function TicketStub({
  train,
  ticket,
  footer,
}: {
  train: Train
  ticket: IssuedTicket
  footer?: ReactNode
}) {
  const t = useT()
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex items-center justify-between gap-4 bg-brand px-5 py-4 text-white sm:px-6">
        <div className="min-w-0">
          <div className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-white/70">
            PNR
          </div>
          <div className="tnum text-[26px] font-bold leading-tight tracking-[-0.01em]">
            {ticket.pnr}
          </div>
        </div>
        <QrGlyph />
      </div>

      <div className="r-perforate h-3.5 border-y border-line bg-canvas-2" aria-hidden="true" />

      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3">
          <TrainIdentity train={train} />
          <JourneyLine
            fromCode={train.fromCode}
            toCode={train.toCode}
            departsAt={ticket.departsAt}
            arrivesAt={ticket.departsAt + train.durationMinute * 60_000}
            durationMinute={train.durationMinute}
          />
          <div className="text-[13.5px] text-ink-3">{shortDate(ticket.departsAt)}</div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-4 sm:grid-cols-4">
          <Cell label={t('Passenger')} value={ticket.passenger.name} />
          <Cell
            label={t('Age / Gender')}
            value={`${ticket.passenger.age} · ${ticket.passenger.gender}`}
          />
          <Cell label="Class" value={ticket.klass} />
          <Cell label={t('Coach / Seat')} value={`${ticket.coach} · ${ticket.berth}`} />
        </div>

        {footer ? <div className="border-t border-line pt-4">{footer}</div> : null}
      </div>
    </div>
  )
}

function Cell({ label, value }: { label: string; value: ReactNode }) {
  const t = useT()
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-3">{t(label)}</div>
      <div className="tnum mt-1 truncate text-[15px] font-bold text-ink">{value}</div>
    </div>
  )
}

/**
 * A QR-shaped mark, deterministically generated.
 *
 * Explicitly not a scannable code — there is nothing real to encode, and a
 * working-looking QR on a prototype ticket would be a small lie.
 */
function QrGlyph() {
  const cells: boolean[] = []
  for (let i = 0; i < 49; i += 1) {
    const r = Math.floor(i / 7)
    const c = i % 7
    const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2)
    cells.push(corner || (r * 7 + c * 3) % 5 < 2)
  }
  return (
    <div
      className="grid shrink-0 grid-cols-7 gap-[2px] rounded-sm bg-white/95 p-2"
      aria-hidden="true"
    >
      {cells.map((on, i) => (
        <span
          key={i}
          className={cx('h-[3.5px] w-[3.5px] rounded-[1px]', on ? 'bg-brand-deep' : 'bg-transparent')}
        />
      ))}
    </div>
  )
}

import { cx } from './ui'
import { useT } from '../lib/i18n'

/**
 * A sleeper coach, seen from above, with one berth lit.
 *
 * This is a diagram, not a picker. The seat has already been chosen by the time
 * anyone sees this; its whole job is to answer the question a berth number does
 * not — *where is that*. "S7 · 42" tells a passenger nothing about whether they
 * are climbing to an upper berth at the far end of the coach or sitting by the
 * door. The picture tells them in one look.
 *
 * ## The layout is the real one
 *
 * An Indian sleeper coach is 72 berths in nine bays of eight, and the numbering
 * is completely regular — which is why no extra data is needed to draw it. In
 * every bay of eight:
 *
 * ```
 *   1  LOWER    4  LOWER      7  SIDE LOWER
 *   2  MIDDLE   5  MIDDLE     8  SIDE UPPER
 *   3  UPPER    6  UPPER
 * ```
 *
 * so berth n sits in bay `floor((n - 1) / 8)`, and its position within the bay
 * is `(n - 1) % 8`. The two facing columns of three are the bay proper; the
 * remaining two are the side berths across the aisle, along the corridor.
 *
 * ## Why it is drawn sideways
 *
 * The familiar rendering of this — the one in every booking app — is a tall
 * scrolling list, because a phone is tall. Rotated a quarter turn it becomes a
 * coach: bays run left to right the way they do in the train, the side berths
 * form the corridor strip along the bottom, and all 72 fit in a panel that
 * needs no scrolling. Turning a list into a plan is most of what makes this
 * read as a railway product rather than a form.
 *
 * ## Restraint
 *
 * One berth is lit. Everything else is the palest blue in the palette, with its
 * number still legible so the lit one can be located by counting from a
 * neighbour. There is no hover state and nothing is clickable: inviting a click
 * on something that cannot be clicked is worse than being obviously inert.
 */

const BAYS = 9
const PER_BAY = 8

/** Where a berth sits, derived entirely from its number. */
export function berthPosition(berth: number) {
  const index = (berth - 1) % PER_BAY
  const bay = Math.floor((berth - 1) / PER_BAY)
  const isSide = index >= 6
  const label = isSide
    ? index === 6
      ? 'Side lower'
      : 'Side upper'
    : ['Lower', 'Middle', 'Upper'][index % 3]
  return { bay, index, isSide, label }
}

export function CoachMap({
  coach,
  berth,
  className,
}: {
  /** Coach code, shown as the caption — "S7". */
  coach: string
  /** The berth to light up. Out-of-range numbers simply light nothing. */
  berth: number
  className?: string
}) {
  const t = useT()
  const target = berthPosition(berth)
  const bays = Array.from({ length: BAYS }, (_, b) => b)

  /** Berth number at a given row of a given bay. Rows read upper → lower. */
  const main = (bay: number, column: 0 | 1, row: 0 | 1 | 2) =>
    bay * PER_BAY + column * 3 + (3 - row)
  const side = (bay: number, which: 0 | 1) => bay * PER_BAY + 7 + which

  const Berth = ({ n }: { n: number }) => {
    const lit = n === berth
    return (
      <div
        className={cx(
          'flex h-6 items-center justify-center rounded-[3px] text-[9.5px] font-bold tabular-nums transition-colors',
          lit
            ? 'bg-brand text-white shadow-[0_0_0_2px_var(--color-brand-soft)]'
            : 'bg-brand-soft/70 text-ink-3',
        )}
        aria-hidden="true"
      >
        {n}
      </div>
    )
  }

  return (
    <figure className={cx('flex flex-col gap-2.5', className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-[12px] font-bold uppercase tracking-[0.09em] text-ink-3">
          Coach {coach} · Sleeper
        </span>
        <span className="text-[13px] font-semibold text-brand">
          Berth {berth} · {target.label}
        </span>
      </figcaption>

      <div className="overflow-hidden rounded-lg border border-line bg-surface p-2.5">
        <div className="flex gap-[3px]">
          {/* Row labels, once, down the left edge. */}
          <div className="flex shrink-0 flex-col gap-[3px] pr-1 text-[8px] font-bold uppercase tracking-[0.06em] text-ink-4">
            <span className="flex h-6 items-center">U</span>
            <span className="flex h-6 items-center">M</span>
            <span className="flex h-6 items-center">L</span>
            <span className="mt-[7px] flex h-6 items-center">S</span>
          </div>

          <div className="flex min-w-0 flex-1 gap-[5px]">
            {bays.map((bay) => (
              <div key={bay} className="flex min-w-0 flex-1 flex-col gap-[3px]">
                {/* The bay proper: two facing columns, upper to lower. */}
                {([0, 1, 2] as const).map((row) => (
                  <div key={row} className="grid grid-cols-2 gap-[3px]">
                    <Berth n={main(bay, 0, row)} />
                    <Berth n={main(bay, 1, row)} />
                  </div>
                ))}

                {/* The corridor: side berths, set apart by the gap above them. */}
                <div className="mt-[7px] grid grid-cols-2 gap-[3px]">
                  <Berth n={side(bay, 0)} />
                  <Berth n={side(bay, 1)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="flex items-center gap-3 text-[11.5px] text-ink-3">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-brand" />
          Your berth
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-brand-soft" />
          Other berths
        </span>
        <span className="ml-auto">{t('U/M/L upper, middle, lower · S side')}</span>
      </p>
    </figure>
  )
}

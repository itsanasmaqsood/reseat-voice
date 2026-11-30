import { cx } from './ui'
import { useT } from '../lib/i18n'

/**
 * The hero visual.
 *
 * Built in the browser rather than shipped as an image so it stays crisp at any
 * size, weighs nothing on a slow connection, and always matches the brand
 * tokens. It follows the reference's pattern: one product object, with floating
 * labels calling out what matters.
 *
 * If a rendered 3D asset replaces this later, drop it in behind the same
 * floating pills — the composition is designed to take either.
 */
export function HeroArt() {
  const t = useT()
  return (
    <div className="relative mx-auto w-full max-w-[360px] select-none" aria-hidden="true">
      {/* Soft wash behind the object */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div className="r-drift h-[280px] w-[280px] rounded-full bg-aqua/45 blur-3xl" />
      </div>

      <div className="r-float">
        <TicketObject />
      </div>

      {/* Floating callouts: the two things a first-time visitor needs to grasp. */}
      <FloatingPill
        className="left-3 -top-8 sm:-left-2"
        tone="accent"
        label={t('Seat handed back')}
      />
      <FloatingPill
        className="-right-2 -bottom-5 sm:-right-6"
        tone="brand"
        label="₹1,100 back to you"
      />
    </div>
  )
}

function TicketObject() {
  const t = useT()
  return (
    <div className="rotate-[-3deg] overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
      {/* Stub head */}
      <div className="flex items-center justify-between gap-3 bg-brand px-5 py-4 text-white">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
            {t('Seat')}
          </div>
          <div className="tnum text-[22px] font-bold leading-tight">S7 · 42</div>
        </div>
        <div className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink">
          {t('Available')}
        </div>
      </div>

      <div className="r-perforate h-3 border-y border-line bg-canvas-2" />

      {/* Journey */}
      <div className="flex flex-col gap-4 px-5 py-5">
        <div className="flex items-center gap-3">
          <div>
            <div className="tnum text-[20px] font-bold leading-none">11:25</div>
            <div className="mt-1 text-[11px] font-bold text-ink-3">NDLS</div>
          </div>
          <div className="flex flex-1 items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-sky" />
            <span className="h-px flex-1 bg-line-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-sky" />
          </div>
          <div className="text-right">
            <div className="tnum text-[20px] font-bold leading-none">10:30</div>
            <div className="mt-1 text-[11px] font-bold text-ink-3">BCT</div>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-line pt-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-3">
              {t('Fare')}
            </div>
            <div className="tnum text-[18px] font-bold">₹1,100</div>
          </div>
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cx(
                  'h-7 w-2 rounded-sm',
                  i < 3 ? 'bg-sky/60' : i === 3 ? 'bg-accent' : 'bg-canvas-2',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function FloatingPill({
  className,
  tone,
  label,
}: {
  className?: string
  tone: 'brand' | 'accent'
  label: string
}) {
  const t = useT()
  return (
    <div
      className={cx(
        'absolute flex items-center gap-2 rounded-full border bg-surface py-2 pl-2.5 pr-4 shadow-md',
        tone === 'brand' ? 'border-brand-line' : 'border-accent-line',
        className,
      )}
    >
      <span
        className={cx(
          'h-6 w-6 shrink-0 rounded-full',
          tone === 'brand' ? 'bg-brand' : 'bg-accent',
        )}
      />
      <span className="whitespace-nowrap text-[13px] font-bold text-ink">{t(label)}</span>
    </div>
  )
}

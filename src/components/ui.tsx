import {
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'
import { useT } from '../lib/i18n'
import { Link } from '../lib/router'
import { Alert as AlertIcon, Check, Chevron, Info } from './icons'

/**
 * The component kit.
 *
 * Rules this file enforces so no screen has to remember them:
 *  - interactive things are at least 44px tall, 48px for anything primary
 *  - status is never carried by colour alone; there is always an icon or a word
 *  - nothing invents a colour, radius or shadow outside the tokens in index.css
 */

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ')

/* ========================================================================== */
/*  Layout                                                                     */
/* ========================================================================== */

export function Container({
  children,
  size = 'default',
  className,
}: {
  children: ReactNode
  size?: 'default' | 'narrow' | 'wide'
  className?: string
}) {
  const widths = {
    narrow: 'max-w-[640px]',
    default: 'max-w-[1120px]',
    wide: 'max-w-[1320px]',
  }
  return (
    <div className={cx('mx-auto w-full px-5 sm:px-8', widths[size], className)}>{children}</div>
  )
}

/**
 * The shell every step of every flow sits in.
 *
 * One container, one measure, one rhythm — the point is that steps four and
 * five of a booking should be recognisably the same page as step one, and the
 * only way to get that is for none of them to decide their own width.
 *
 * 1240px and centred. The two extremes were both tried and both wrong: a 640px
 * column left two thirds of a wide monitor empty, and full-bleed stretched a
 * name field across 1400px. This is the measure a product dashboard uses,
 * because it is the one where a two-column grid still has a readable line
 * length in each column.
 *
 * `min-h`, not `h`. Forcing every step into exactly one screen is what made
 * content clip and pushed actions away from the content they act on; a step
 * that genuinely needs more height is allowed to have it. What is *not*
 * allowed is a scroll container inside the page — the page scrolls, or nothing
 * does.
 */
/**
 * The frame every step sits in.
 *
 * `fit` means the screen has to hold everything at once — no scrolling, on a
 * laptop. It buys that back from the vertical rhythm rather than from the
 * content: tighter page padding and tighter gaps between the head, the body
 * and the actions. Roughly 40px, which is the difference between a screen
 * that fits and one that hides its own primary button below the fold.
 */
export function FlowPage({ children, fit }: { children: ReactNode; fit?: boolean }) {
  return (
    <div
      className={cx(
        'mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10',
        fit ? 'py-4 sm:py-5' : 'py-6 sm:py-8',
      )}
    >
      <div className={cx('r-rise flex flex-col', fit ? 'gap-4 sm:gap-5' : 'gap-6 sm:gap-7')}>
        {children}
      </div>
    </div>
  )
}

/**
 * The head of a step: where you are, what is being asked, and — optionally —
 * a control that belongs to the question rather than to the answer.
 *
 * Progress sits above the question rather than beside it, so the eye lands on
 * the question first and the bar is available to glance at rather than read.
 */
export function StepHead({
  progress,
  eyebrow,
  title,
  lead,
  aside,
}: {
  progress?: ReactNode
  eyebrow?: string
  title: ReactNode
  lead?: ReactNode
  /** A control that belongs to the question — a demo-fill button, say. */
  aside?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4">
      {progress}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <h1 className="display text-[26px] leading-[1.1] sm:text-[32px]">{title}</h1>
          {lead ? (
            <p className="max-w-[62ch] text-[14.5px] leading-snug text-ink-2 sm:text-[15.5px]">
              {lead}
            </p>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </header>
  )
}

/**
 * The content of a step, on a twelve-column grid.
 *
 * Twelve columns rather than two panes. Panes gave every step the same 50/50
 * split whatever it contained, which is how a screen ends up with a form on one
 * side and a half-empty box on the other; spans let each step say how its own
 * content divides — 7/5 for a form with context beside it, 8/4 for a decision
 * with a summary, 12 for a list.
 */
export function StepGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7', className)}>
      {children}
    </div>
  )
}

/**
 * One column of a StepGrid.
 *
 * Below lg every column is full width, because a half-width column on a tablet
 * is two cramped columns rather than one clear one.
 */
export function Col({
  span,
  children,
  className,
}: {
  span: 4 | 5 | 6 | 7 | 8 | 12
  children: ReactNode
  className?: string
}) {
  const spans = {
    4: 'lg:col-span-4',
    5: 'lg:col-span-5',
    6: 'lg:col-span-6',
    7: 'lg:col-span-7',
    8: 'lg:col-span-8',
    12: 'lg:col-span-12',
  }
  return (
    <div className={cx('flex min-w-0 flex-col gap-4', spans[span], className)}>{children}</div>
  )
}

/**
 * The step's primary action.
 *
 * It sits at the end of the column that holds the question, not pinned to the
 * bottom of the window. A button floating at the foot of a wide page is
 * disconnected from the thing it acts on; directly under the last field, it
 * reads as the end of that field's sentence.
 *
 * Fixed to the bottom edge on small screens, where there is no spare height and
 * a thumb expects it there.
 */
export function StepAction({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="hidden flex-col gap-2.5 pt-1 sm:flex">{children}</div>
      <div
        aria-hidden="true"
        className="pointer-events-none invisible flex flex-col gap-2.5 px-5 py-3.5 sm:hidden"
      >
        {children}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 px-5 py-3.5 backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-[640px] flex-col gap-2.5">{children}</div>
      </div>
    </>
  )
}

export function PageTitle({
  eyebrow,
  title,
  lead,
  art,
}: {
  eyebrow?: string
  title: ReactNode
  lead?: ReactNode
  /**
   * An optional mark for the step, rendered on the eyebrow line.
   *
   * On the eyebrow line specifically, because a flow step is sized to exactly
   * one screen and the two obvious placements both cost height: stacked above,
   * it adds its own; set beside the title, it narrows the title column enough
   * to wrap one more line, which on a 390px phone was worse. Sharing a row with
   * the eyebrow costs the difference between a 16px label and a 32px tile, and
   * nothing else.
   *
   * It is there for the passenger who recognises a picture faster than a
   * sentence — which, on a booking site read across a dozen first languages, is
   * most of them.
   */
  art?: ReactNode
}) {
  // Smaller than a marketing h1 on purpose: inside a flow the title is a
  // question the passenger answers below it, and a 42px question crowds out
  // the answer it is asking for.
  return (
    <header className="flex flex-col gap-2">
      {art || eyebrow ? (
        <div className="flex items-center gap-2.5">
          {art}
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        </div>
      ) : null}
      <h1 className="display text-[23px] leading-[1.12] sm:text-[27px]">{title}</h1>
      {lead ? (
        <p className="max-w-[56ch] text-[14px] leading-snug text-ink-2 sm:text-[15px]">{lead}</p>
      ) : null}
    </header>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-3">{children}</span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'left',
}: {
  eyebrow?: string
  title: ReactNode
  lead?: ReactNode
  align?: 'left' | 'center'
}) {
  return (
    <div
      className={cx(
        'flex flex-col gap-3',
        align === 'center' && 'items-center text-center',
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="display text-[30px] leading-[1.12] sm:text-[38px]">{title}</h2>
      {lead ? (
        <p className="max-w-[58ch] text-[17px] leading-relaxed text-ink-2">{lead}</p>
      ) : null}
    </div>
  )
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cx('border-0 border-t border-line', className)} />
}

/* ========================================================================== */
/*  Surfaces                                                                   */
/* ========================================================================== */

export function Card({
  children,
  tone = 'plain',
  padding = 'md',
  interactive = false,
  selected = false,
  className,
}: {
  children: ReactNode
  tone?: 'plain' | 'brand' | 'accent' | 'danger' | 'quiet'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
  selected?: boolean
  className?: string
}) {
  const tones = {
    plain: 'bg-surface border-line',
    quiet: 'bg-canvas-2 border-line',
    brand: 'bg-brand-soft border-brand-line',
    accent: 'bg-accent-soft border-accent-line',
    danger: 'bg-danger-soft border-danger-line',
  }
  const pads = { none: '', sm: 'p-3.5', md: 'p-4 sm:p-5', lg: "p-5 sm:p-6" }
  return (
    <div
      className={cx(
        'rounded-xl border',
        tones[tone],
        pads[padding],
        interactive && 'transition-shadow duration-200 hover:shadow-md',
        selected && 'ring-2 ring-brand ring-offset-2 ring-offset-canvas',
        className,
      )}
    >
      {children}
    </div>
  )
}

/* ========================================================================== */
/*  Actions                                                                    */
/* ========================================================================== */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-md font-semibold ' +
  'transition-all duration-150 ease-out select-none ' +
  'disabled:pointer-events-none disabled:opacity-45'

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white shadow-xs hover:bg-brand-hover hover:shadow-sm active:translate-y-px',
  secondary:
    'bg-surface text-ink border border-line-2 hover:bg-canvas-2 hover:border-ink-4 active:translate-y-px',
  ghost: 'bg-transparent text-ink-2 hover:bg-canvas-2 hover:text-ink',
  danger:
    'bg-surface text-danger border border-danger-line hover:bg-danger-soft active:translate-y-px',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 text-[14px]',
  md: 'h-12 px-5 text-[15px]',
  lg: 'h-14 px-7 text-[16px]',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  className,
  ...rest
}: {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  full?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cx(buttonBase, buttonVariants[variant], buttonSizes[size], full && 'w-full', className)}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Same shape as Button, but navigates. Keeps CTAs copyable and tab-friendly. */
export function ButtonLink({
  to,
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  className,
}: {
  to: string
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  full?: boolean
  className?: string
}) {
  return (
    <Link
      to={to}
      className={cx(
        buttonBase,
        buttonVariants[variant],
        buttonSizes[size],
        full && 'w-full',
        'no-underline',
        className,
      )}
    >
      {children}
    </Link>
  )
}

/**
 * The step's action.
 *
 * `mt-auto` is what pins it to the bottom of a FlowPage column, so the button
 * lands in the same place on every screen of a flow no matter how tall the
 * question above it is. A control that moves between steps is a control the
 * passenger has to re-find each time.
 *
 * Fixed to the bottom edge on small screens, where there is no spare height to
 * give it.
 */
export function StickyActions({ children }: { children: ReactNode }) {
  return <StepAction>{children}</StepAction>
}

/* ========================================================================== */
/*  Status                                                                     */
/* ========================================================================== */

export function Badge({
  children,
  tone = 'neutral',
  icon,
}: {
  children: ReactNode
  tone?: 'neutral' | 'brand' | 'accent' | 'danger' | 'solid'
  icon?: ReactNode
}) {
  const tones = {
    neutral: 'bg-canvas-2 text-ink-2 border-line',
    brand: 'bg-brand-soft text-brand-deep border-brand-line',
    accent: 'bg-accent-soft text-accent-deep border-accent-line',
    danger: 'bg-danger-soft text-danger-deep border-danger-line',
    solid: 'bg-brand text-white border-brand',
  }
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
        'text-[11.5px] font-bold uppercase tracking-[0.07em] whitespace-nowrap',
        tones[tone],
      )}
    >
      {icon}
      {children}
    </span>
  )
}

/**
 * Never colour alone: every alert carries an icon and a written title, so it
 * still reads correctly in greyscale or with a colour vision deficiency.
 */
export function Alert({
  tone = 'info',
  title,
  children,
  action,
}: {
  tone?: 'info' | 'success' | 'warning' | 'error'
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  const t = useT()
  const config = {
    info: { card: 'bg-canvas-2 border-line', ink: 'text-ink', Icon: Info },
    success: { card: 'bg-brand-soft border-brand-line', ink: 'text-brand-deep', Icon: Check },
    warning: { card: 'bg-accent-soft border-accent-line', ink: 'text-accent-deep', Icon: AlertIcon },
    error: { card: 'bg-danger-soft border-danger-line', ink: 'text-danger-deep', Icon: AlertIcon },
  }[tone]
  const { Icon } = config

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx('flex gap-3 rounded-lg border p-4', config.card)}
    >
      <span className={cx('mt-0.5 shrink-0', config.ink)}>
        <Icon size={20} />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <p className={cx('text-[15px] font-bold leading-snug', config.ink)}>{title}</p>
        {children ? (
          <div className="text-[14.5px] leading-relaxed text-ink-2">{children}</div>
        ) : null}
        {action ? <div className="mt-1.5">{t(action)}</div> : null}
      </div>
    </div>
  )
}

/** The prototype disclosure that must sit next to anything invented. */
export function DemoNote({ children = 'Example values — prototype' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-2 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">
      <span className="h-1.5 w-1.5 rounded-full bg-ink-4" aria-hidden="true" />
      {children}
    </span>
  )
}

export function LiveDot({ label = 'Live' }: { label?: string }) {
  const t = useT()
  return (
    <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em] text-brand">
      <span className="r-pulse h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
      {t(label)}
    </span>
  )
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  const t = useT()
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-2 bg-surface px-6 py-14 text-center">
      {icon ? <span className="text-ink-4">{icon}</span> : null}
      <p className="text-[18px] font-bold">{title}</p>
      {children ? (
        <div className="max-w-[42ch] text-[15px] leading-relaxed text-ink-2">{children}</div>
      ) : null}
      {action ? <div className="mt-2">{t(action)}</div> : null}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('r-skeleton rounded-md', className)} aria-hidden="true" />
}

/* ========================================================================== */
/*  Data display                                                               */
/* ========================================================================== */

export function Money({
  value,
  size = 'md',
  tone = 'ink',
  strike = false,
}: {
  value: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  tone?: 'ink' | 'brand' | 'danger' | 'muted'
  strike?: boolean
}) {
  const sizes = {
    sm: 'text-[16px]',
    md: 'text-[22px]',
    lg: 'text-[32px]',
    xl: 'text-[44px] sm:text-[52px]',
  }
  const tones = {
    ink: 'text-ink',
    brand: 'text-brand',
    danger: 'text-danger',
    muted: 'text-ink-3',
  }
  return (
    <span
      className={cx(
        'tnum font-bold leading-none tracking-[-0.02em]',
        sizes[size],
        tones[tone],
        strike && 'line-through decoration-2',
      )}
    >
      {value}
    </span>
  )
}

/** A labelled row in a breakdown. `emphasis` marks the line that is the total. */
export function LineItem({
  label,
  value,
  hint,
  emphasis = false,
  tone = 'ink',
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  emphasis?: boolean
  tone?: 'ink' | 'brand' | 'danger' | 'muted'
}) {
  const t = useT()
  const tones = {
    ink: 'text-ink',
    brand: 'text-brand',
    danger: 'text-danger',
    muted: 'text-ink-3',
  }
  return (
    <div className="flex items-start justify-between gap-6 py-3">
      <div className="min-w-0">
        <div className={cx('text-[15px]', emphasis ? 'font-bold text-ink' : 'text-ink-2')}>
          {t(label)}
        </div>
        {hint ? <div className="mt-0.5 text-[13px] leading-snug text-ink-3">{hint}</div> : null}
      </div>
      <div
        className={cx(
          'tnum shrink-0 whitespace-nowrap',
          emphasis ? 'text-[19px] font-bold' : 'text-[15px] font-semibold',
          tones[tone],
        )}
      >
        {value}
      </div>
    </div>
  )
}

export function KeyValue({ label, value }: { label: ReactNode; value: ReactNode }) {
  const t = useT()
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[12px] font-bold uppercase tracking-[0.09em] text-ink-3">{t(label)}</dt>
      <dd className="text-[16px] font-semibold text-ink">{value}</dd>
    </div>
  )
}

/* ========================================================================== */
/*  Forms                                                                      */
/* ========================================================================== */

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string
  hint?: ReactNode
  error?: ReactNode
  children: ReactNode
  htmlFor?: string
}) {
  const t = useT()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[14px] font-bold text-ink">
        {t(label)}
      </label>
      {children}
      {error ? (
        <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-danger">
          <AlertIcon size={15} />
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13.5px] leading-snug text-ink-3">{hint}</p>
      ) : null}
    </div>
  )
}

const controlClass =
  'w-full rounded-md border bg-surface px-4 text-[16px] font-medium text-ink ' +
  'placeholder:font-normal placeholder:text-ink-4 transition-colors duration-150 ' +
  'hover:border-ink-4 focus:border-brand focus:outline-none'

export function TextInput({
  invalid = false,
  className,
  ...rest
}: { invalid?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(
        controlClass,
        'h-14',
        invalid ? 'border-danger' : 'border-line-2',
        className,
      )}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  )
}

export function Select({
  invalid = false,
  className,
  children,
  ...rest
}: { invalid?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cx(
          controlClass,
          'h-14 cursor-pointer appearance-none pr-11',
          invalid ? 'border-danger' : 'border-line-2',
          className,
        )}
        aria-invalid={invalid || undefined}
        {...rest}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-ink-3">
        <Chevron size={18} className="rotate-90" />
      </span>
    </div>
  )
}

/** Large, obvious segmented choice. Used where a dropdown would be overkill. */
export function ChoiceRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (next: T) => void
}) {
  const t = useT()
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="text-[14px] font-bold text-ink">
        {t(label)}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={cx(
                'h-12 min-w-[84px] rounded-md border px-4 text-[15px] font-semibold transition-colors',
                active
                  ? 'border-brand bg-brand-soft text-brand-deep'
                  : 'border-line-2 bg-surface text-ink-2 hover:border-ink-4 hover:text-ink',
              )}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ========================================================================== */
/*  Progress                                                                   */
/* ========================================================================== */

/**
 * Where you are in a flow, and how much is left. Never more than six steps.
 *
 * Bar and caption share one row. Stacked, this was 36px of chrome on a step
 * that has under 400px left for its actual question.
 */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  const t = useT()
  return (
    <nav aria-label="Progress" className="flex items-center gap-3">
      <div className="flex flex-1 items-center gap-1.5">
        {steps.map((step, i) => (
          <div
            key={step}
            className={cx(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              i < current ? 'bg-brand' : i === current ? 'bg-brand/45' : 'bg-line',
            )}
          />
        ))}
      </div>
      <p className="shrink-0 text-[12px] font-semibold text-ink-3">
        {t('Step')} {Math.min(current + 1, steps.length)} {t('of')} {steps.length}
        <span className="text-ink-4"> · </span>
        <span className="text-ink-2">{t(steps[Math.min(current, steps.length - 1)])}</span>
      </p>
    </nav>
  )
}

export type TimelineState = 'done' | 'active' | 'todo' | 'failed'

export function Timeline({
  items,
}: {
  items: Array<{ title: string; detail?: ReactNode; state: TimelineState }>
}) {
  const t = useT()
  return (
    <ol className="flex flex-col">
      {items.map((item, i) => {
        const last = i === items.length - 1
        return (
          <li key={t(item.title)} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={cx(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2',
                  item.state === 'done' && 'border-brand bg-brand text-white',
                  item.state === 'active' && 'border-brand bg-surface text-brand',
                  item.state === 'todo' && 'border-line-2 bg-surface text-ink-4',
                  item.state === 'failed' && 'border-danger bg-surface text-danger',
                )}
              >
                {item.state === 'done' ? (
                  <Check size={16} />
                ) : item.state === 'active' ? (
                  <span className="r-pulse h-2.5 w-2.5 rounded-full bg-brand" />
                ) : item.state === 'failed' ? (
                  <AlertIcon size={16} />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-ink-4" />
                )}
              </span>
              {!last ? (
                <span
                  className={cx(
                    'my-1 w-0.5 flex-1 rounded-full',
                    item.state === 'done' ? 'bg-brand' : 'bg-line',
                  )}
                />
              ) : null}
            </div>
            <div className={cx('min-w-0 pb-7', last && 'pb-0')}>
              <p
                className={cx(
                  'text-[16px] font-bold leading-tight',
                  item.state === 'todo' ? 'text-ink-3' : 'text-ink',
                )}
              >
                {t(item.title)}
              </p>
              {item.detail ? (
                <div className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{t(item.detail)}</div>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { cx }

/* ==========================================================================
   Compatibility shims, during the move to the StepHead/StepGrid/Col system.

   Screens are being recomposed one at a time; these keep the ones that have
   not been reached yet compiling and working. Each disappears the moment its
   last caller is converted — grep before assuming any of them is still needed.
   ========================================================================== */

/**
 * @deprecated Use <StepGrid> with explicit <Col span> children.
 *
 * A plain vertical stack, NOT a StepGrid. Routing an unconverted screen's
 * children straight into the twelve-column grid made each block its own
 * one-column grid item — every card on those screens collapsed to about 100px
 * wide and the text set one word per line. A screen that has not been
 * recomposed yet must simply stack.
 */
export function FlowBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('flex flex-col gap-4 sm:gap-5', className)}>{children}</div>
}

import { useState, type ReactNode } from 'react'
import { cx } from './ui'

/**
 * An artwork slot.
 *
 * Renders a generated 3D asset when one exists at `src`, and falls back to a
 * tinted icon tile when it does not. That means the site looks finished today
 * and gets better the moment art is dropped into `public/art/` — no code
 * change, no broken-image icon in between.
 *
 * See ASSETS.md for the prompt behind every filename.
 */
export function ArtTile({
  src,
  icon,
  tone = 'brand',
  size = 'md',
  className,
}: {
  /** e.g. "./art/step-1-hand-back.png". Optional until the asset exists. */
  src?: string
  /** Shown until the asset lands, and if it ever fails to load. */
  icon: ReactNode
  tone?: 'brand' | 'accent' | 'sky' | 'onBlue'
  size?: 'tiny' | 'xs' | 'sm' | 'md' | 'lg' | 'wide'
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  const sizes = {
    tiny: 'h-8 w-8 rounded-md',
    xs: 'h-11 w-11 rounded-lg',
    sm: 'h-14 w-14 rounded-lg',
    md: 'h-20 w-20 rounded-xl',
    lg: 'h-24 w-24 rounded-xl',
    // A 16:9 explainer, not an icon. These carry an argument that would
    // otherwise be a paragraph, so they take the full column width and reserve
    // their aspect ratio up front — a diagram that reflows the page when it
    // finally loads is worse than no diagram.
    wide: 'aspect-[16/9] w-full rounded-xl',
  }
  const tones = {
    brand: 'bg-brand-soft text-brand',
    accent: 'bg-accent-soft text-accent-deep',
    sky: 'bg-sky-soft text-sky-deep',
    onBlue: 'bg-white/12 text-white',
  }

  if (src && !failed) {
    // The artwork is drawn on white and stays that way — cutting it out means
    // deciding where the paper ends, and near-white highlights inside these
    // renders lose that argument: an earlier pass ate the pale hand and the
    // faded second ticket. So the tile carries the same white the art was drawn
    // on, and reads as a plate rather than as a mistake.
    //
    // The blue section gets the plate too, and needs it most: the artwork is
    // brand blue, and brand blue on a brand blue panel is very nearly invisible.
    // The four files there are also cut out — at the safest possible threshold —
    // so the plate is what shows through rather than a second, slightly
    // different white.
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cx(
          size === 'wide' ? 'object-contain' : 'shrink-0 object-contain',
          'bg-white',
          sizes[size],
          className,
        )}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cx(
        'flex shrink-0 items-center justify-center',
        sizes[size],
        tones[tone],
        className,
      )}
    >
      {icon}
    </span>
  )
}

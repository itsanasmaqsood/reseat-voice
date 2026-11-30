import type { SVGProps } from 'react'

/**
 * One icon family: 24px grid, 1.75 stroke, round caps, currentColor.
 *
 * Hand-drawn rather than pulled from a library so the weight matches the
 * typeface and nothing arrives with its own visual accent. Icons are always
 * decorative here — every one sits beside a text label, never instead of it.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const ArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </Svg>
)

export const ArrowLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 12H5" />
    <path d="m11 18-6-6 6-6" />
  </Svg>
)

export const ArrowDown = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 4v15" />
    <path d="m18 13-6 6-6-6" />
  </Svg>
)

export const Check = (p: IconProps) => (
  <Svg {...p}>
    <path d="m4 12.5 5 5L20 6.5" />
  </Svg>
)

export const Alert = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5" />
    <path d="M12 16.5h.01" />
  </Svg>
)

export const Info = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5" />
    <path d="M12 7.5h.01" />
  </Svg>
)

export const Search = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Svg>
)

export const Ticket = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 8.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.2a2.3 2.3 0 0 0 0 4.6v1.2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.2a2.3 2.3 0 0 0 0-4.6Z" />
    <path d="M14 7v10" strokeDasharray="1.5 2.5" />
  </Svg>
)

export const Seat = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 4h5a3 3 0 0 1 3 3v6H6Z" />
    <path d="M6 16h12" />
    <path d="M18 13v7" />
    <path d="M6 13v7" />
  </Svg>
)

export const Clock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
)

export const Shield = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.5 5 6.2v5c0 4.2 2.9 7.6 7 9.3 4.1-1.7 7-5.1 7-9.3v-5Z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </Svg>
)

export const Chevron = (p: IconProps) => (
  <Svg {...p}>
    <path d="m9 5 7 7-7 7" />
  </Svg>
)

export const Close = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
)

export const Menu = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
)

export const Repeat = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 9a4 4 0 0 1 4-4h9" />
    <path d="m14 2 3 3-3 3" />
    <path d="M20 15a4 4 0 0 1-4 4H7" />
    <path d="m10 22-3-3 3-3" />
  </Svg>
)

export const Wallet = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 8a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2" />
    <rect x="3" y="8" width="18" height="11" rx="2.5" />
    <path d="M16.5 13.5h.01" />
  </Svg>
)

export const User = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </Svg>
)

export const Train = (p: IconProps) => (
  <Svg {...p}>
    <rect x="5" y="3.5" width="14" height="13" rx="3" />
    <path d="M5 10h14" />
    <path d="M9 13.5h.01M15 13.5h.01" />
    <path d="m7.5 16.5-2 4M16.5 16.5l2 4" />
  </Svg>
)

/** The wordmark's companion glyph: a seat handed back. */
export const Logo = ({ size = 28, ...rest }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    <rect width="32" height="32" rx="9" fill="currentColor" />
    <path
      d="M21.5 11.5H14a5 5 0 0 0 0 10h1.8"
      stroke="#fff"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="m17.4 7.6-4.2 3.9 4.2 3.9"
      stroke="#fff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** A one-press shortcut. Used only for demo-fill controls. */
export const Wand = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 4V2M15 10V8M12.5 6h-2M19.5 6h-2M13 13 4 22" />
    <path d="m16.5 9.5 2-2M19 16v-2M22 15h-2" />
  </Svg>
)

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react'

/**
 * A hash router in sixty lines, instead of a dependency.
 *
 * Hash routing is the deliberate choice: the built site has to open from a
 * bare static host — Netlify Drop, GitHub Pages, a file server — with no
 * rewrite rules. A history router would 404 on a deep link in exactly those
 * places, and a broken link is the one thing this prototype cannot afford.
 */

interface RouterValue {
  path: string
  navigate: (to: string, opts?: { replace?: boolean }) => void
  back: () => void
}

const RouterContext = createContext<RouterValue | null>(null)

function readHash(): string {
  const raw = window.location.hash.replace(/^#/, '')
  if (!raw || raw === '/') return '/'
  return raw.startsWith('/') ? raw : `/${raw}`
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(readHash)

  useEffect(() => {
    const onChange = () => setPath(readHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const next = to.startsWith('/') ? to : `/${to}`
    if (readHash() === next) return
    if (opts?.replace) {
      window.location.replace(`${window.location.pathname}${window.location.search}#${next}`)
      setPath(next)
    } else {
      window.location.hash = next
    }
  }, [])

  const back = useCallback(() => window.history.back(), [])

  // Every step of a flow starts at the top of itself. Landing mid-form after a
  // "Continue" is disorienting, especially on a phone.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [path])

  const value = useMemo(() => ({ path, navigate, back }), [path, navigate, back])
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider')
  return ctx
}

/**
 * A real anchor, so the link is copyable, openable in a new tab, and
 * announced correctly by a screen reader. The click handler only exists to
 * keep same-tab navigation from touching the network.
 */
export function Link({
  to,
  children,
  onClick,
  ...rest
}: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRouter()
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

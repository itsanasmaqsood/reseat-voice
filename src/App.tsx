import type { ReactNode } from 'react'
import { RouterProvider, useRouter } from './lib/router'
import { AppStateProvider } from './state/AppState'
import { LangProvider, useT } from './lib/i18n'
import { Footer, Header } from './components/Chrome'
import { ButtonLink, Container, EmptyState } from './components/ui'
import { Search as SearchIcon } from './components/icons'

import { Landing } from './pages/Landing'
import { Voice } from './pages/Voice'
import { How } from './pages/How'
import { Help } from './pages/Help'
import { Disclosure } from './pages/Disclosure'
import { Trips } from './pages/Trips'

import { AddTicket } from './pages/release/AddTicket'
import { Verify } from './pages/release/Verify'
import { Otp } from './pages/release/Otp'
import { Value } from './pages/release/Value'
import { Confirm } from './pages/release/Confirm'
import { Status } from './pages/release/Status'

import { Search } from './pages/find/Search'
import { Results } from './pages/find/Results'
import { Details } from './pages/find/Details'
import { Passenger } from './pages/find/Passenger'
import { Payment } from './pages/find/Payment'
import { Success } from './pages/find/Success'

/**
 * Route table.
 *
 * Flat and explicit — with seventeen routes there is nothing a nested router
 * would buy that a lookup does not, and this way every URL in the product is
 * visible in one place.
 */
function Route(): ReactNode {
  const { path } = useRouter()

  // Status is addressable by reference so an older release can be
  // reopened from My trips without losing which one was meant.
  if (path.startsWith('/release/status/')) {
    return <Status reference={decodeURIComponent(path.slice('/release/status/'.length))} />
  }

  switch (path) {
    case '/':
      return <Landing />
    case '/speak':
      return <Voice key="speak" />
    case '/demo':
      return <Voice key="demo" demo />
    case '/how':
      return <How />
    case '/help':
      return <Help />
    case '/disclosure':
      return <Disclosure />
    case '/trips':
      return <Trips />

    case '/release':
      return <AddTicket />
    case '/release/verify':
      return <Verify />
    case '/release/otp':
      return <Otp />
    case '/release/value':
      return <Value />
    case '/release/confirm':
      return <Confirm />
    case '/release/status':
      return <Status />

    case '/find':
      return <Search />
    case '/find/results':
      return <Results />
    case '/find/ticket':
      return <Details />
    case '/find/passenger':
      return <Passenger />
    case '/find/payment':
      return <Payment />
    case '/find/success':
      return <Success />

    default:
      return <NotFound path={path} />
  }
}

function NotFound({ path }: { path: string }) {
  const t = useT()
  return (
    <Container className="py-20">
      <EmptyState
        icon={<SearchIcon size={34} />}
        title={t('That page doesn’t exist')}
        action={
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <ButtonLink to="/" variant="secondary">
              {t('Go home')}
            </ButtonLink>
            <ButtonLink to="/find">{t('Find a seat')}</ButtonLink>
          </div>
        }
      >
        {t('Nothing is served at')} <span className="tnum font-semibold text-ink">{path}</span>. It may have
        been a link from an older version of this prototype.
      </EmptyState>
    </Container>
  )
}

/**
 * The shell around every route.
 *
 * The footer is deliberately absent inside a flow. A flow step is sized to one
 * screen so the passenger can answer and move on without scrolling; a 340px
 * footer under it re-introduces a scrollbar on every single step, and the
 * scrollbar is the thing that makes a four-question flow feel like a form.
 *
 * Site-wide links belong on pages people browse, and every flow ends on a
 * screen that offers the next move explicitly.
 */
function Shell() {
  const t = useT()
  const { path } = useRouter()
  const inFlow = path.startsWith('/release') || path.startsWith('/find')

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2.5 focus:text-[15px] focus:font-bold focus:text-white"
      >
        {t('Skip to content')}
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Route />
      </main>
      {inFlow ? null : <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <LangProvider>
    <AppStateProvider>
      <RouterProvider>
        <Shell />
      </RouterProvider>
    </AppStateProvider>
    </LangProvider>
  )
}

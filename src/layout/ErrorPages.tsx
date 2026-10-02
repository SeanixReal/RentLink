import type { ReactNode } from 'react'
import { LockKeyhole, SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { useApp } from '@/store/AppStore'
import { ButtonLink } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { Logo } from '@/ui/Logo'
import { useDocumentTitle } from '@/ui/hooks'
import { HOME } from './nav'

function Standalone({ children }: { children: ReactNode }) {
  return (
    <main className="standalone" id="main">
      <Logo to="/" />
      <div className="standalone__card">{children}</div>
    </main>
  )
}

/** Shown when a signed-in account opens a page that belongs to another role (FR-10). */
export function Forbidden() {
  useDocumentTitle('No access')
  const { me } = useApp()
  return (
    <Standalone>
      <EmptyState
        icon={<LockKeyhole size={20} strokeWidth={2} />}
        title="You don’t have access to this page"
        action={
          <ButtonLink variant="primary" to={me ? HOME[me.role] : '/login'}>
            {me ? 'Go to my dashboard' : 'Sign in'}
          </ButtonLink>
        }
      >
        This page belongs to a different kind of account. RentLink only shows each person the records linked to their own
        account and role.
      </EmptyState>
    </Standalone>
  )
}

/** Shown when a record doesn't exist or isn't linked to the signed-in account. */
export function RecordNotAvailable({ back, what }: { back: { to: string; label: string }; what: string }) {
  useDocumentTitle('Not available')
  return (
    <EmptyState
      icon={<LockKeyhole size={20} strokeWidth={2} />}
      title={`This ${what} isn’t available to you`}
      action={
        <ButtonLink to={back.to} variant="primary">
          {back.label}
        </ButtonLink>
      }
    >
      It may not exist, or it may belong to another account. You can only open records linked to your own account.
    </EmptyState>
  )
}

/** An unknown address inside a signed-in section: shown within the app shell. */
export function PageMissing() {
  useDocumentTitle('Page not found')
  const { me } = useApp()
  return (
    <EmptyState
      icon={<SearchX size={20} strokeWidth={2} />}
      title="We can’t find that page"
      action={
        <ButtonLink variant="primary" to={me ? HOME[me.role] : '/login'}>
          Go to my dashboard
        </ButtonLink>
      }
    >
      The link may be mistyped or out of date.
    </EmptyState>
  )
}

export function NotFound() {
  useDocumentTitle('Page not found')
  const { me } = useApp()
  return (
    <Standalone>
      <EmptyState
        icon={<SearchX size={20} strokeWidth={2} />}
        title="We can’t find that page"
        action={
          <ButtonLink variant="primary" to={me ? HOME[me.role] : '/login'}>
            {me ? 'Go to my dashboard' : 'Go to sign in'}
          </ButtonLink>
        }
      >
        The link may be mistyped or out of date. <Link to="/">Return to the start</Link>.
      </EmptyState>
    </Standalone>
  )
}

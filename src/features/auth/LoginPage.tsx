import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Building, House, ShieldCheck, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Navigate, useLocation } from 'react-router'
import { Link } from 'react-router'
import { DEMO_LOGINS, DEMO_PASSWORD } from '@/domain/seed'
import type { DemoLogin } from '@/domain/seed'
import type { Role } from '@/domain/types'
import { HOME } from '@/layout/nav'
import { useApp } from '@/store/AppStore'
import { Banner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { PasswordField, TextField } from '@/ui/Field'
import { Logo } from '@/ui/Logo'
import { ThemeToggle } from '@/ui/ThemeToggle'
import { useToast } from '@/ui/Toast'
import { useDocumentTitle } from '@/ui/hooks'

const ROLE_ICON: Record<Role, LucideIcon> = {
  landlord: Building,
  tenant: House,
  staff: Wrench,
  admin: ShieldCheck,
}

/** Sends someone back to the page they were trying to open, if it belongs to their role. */
function destination(role: Role, from: unknown): string {
  return typeof from === 'string' && from.startsWith(`/${role}`) ? from : HOME[role]
}

export function LoginPage() {
  useDocumentTitle('Sign in')
  const { me, signIn, resetDemo } = useApp()
  const location = useLocation()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  if (me) return <Navigate to={destination(me.role, (location.state as { from?: string } | null)?.from)} replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Enter your email address and password.')
      return
    }
    setLoading(true)
    const result = await signIn(email, password)
    setLoading(false)
    if (!result.ok) {
      // Never say which field was wrong (SRS 6.1). A deactivated account is only named once the credentials were right.
      setError(
        result.reason === 'deactivated'
          ? 'This account has been deactivated. Contact your landlord or the RentLink administrator.'
          : 'The email address or password is incorrect. Check both and try again.',
      )
    }
  }

  function fill(demo: DemoLogin) {
    setEmail(demo.email)
    setPassword(DEMO_PASSWORD)
    setError(null)
    formRef.current?.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus()
  }

  return (
    <main className="auth" id="main">
      <div className="auth__orbs" aria-hidden="true">
        <span className="auth__orb--hi" />
        <span className="auth__orb--ink" />
        <span className="auth__orb--violet" />
      </div>
      <div className="auth__theme">
        <ThemeToggle />
      </div>

      <div className="auth__logo">
        <Logo />
      </div>

      <div className="auth-card">
        <section className="pane auth-form" aria-labelledby="signin-title">
          <form ref={formRef} className="auth-form__body" onSubmit={onSubmit} noValidate>
            <div className="auth-form__intro">
              <h1 id="signin-title" className="auth-title">
                Welcome back
              </h1>
              <p className="muted">One record of rent bills, receipts and repair requests for landlords and tenants.</p>
            </div>

            {error ? <Banner tone="error">{error}</Banner> : null}

            <TextField
              label="Email address"
              type="email"
              name="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordField
              label="Password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" variant="primary" block loading={loading}>
              Sign in
            </Button>

            <p className="auth-form__alt">
              New landlord or tenant? <Link to="/register">Create an account</Link>
            </p>
            <p className="field__hint">
              Maintenance staff and System Admin accounts are created by the administrator, not by sign-up.
            </p>
          </form>
        </section>

        <aside className="pane auth-demo" aria-labelledby="demo-title">
          <p className="auth-demo__tag">Prototype demo</p>
          <h2 id="demo-title" className="auth-demo__title">
            Try a ready-made account
          </h2>
          <p className="muted">
            Choose a role and its sign-in details fill in for you. Everything here is sample data that stays in your
            browser.
          </p>
          <ul className="demo-list">
            {DEMO_LOGINS.map((d) => {
              const Icon = ROLE_ICON[d.role]
              return (
                <li key={d.role}>
                  <button type="button" className="demo" onClick={() => fill(d)}>
                    <span className="demo__icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <span className="demo__role">{d.label}</span>
                    <span className="demo__name">{d.name}</span>
                    <span className="demo__mail mono">{d.email}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>
            Reset demo data
          </Button>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        confirmLabel="Reset data"
        danger
        onConfirm={() => {
          resetDemo()
          setConfirmReset(false)
          toast.push({ title: 'Demo data reset', body: 'Sample records are back to how they started.' })
        }}
        onCancel={() => setConfirmReset(false)}
      >
        Every account, bill, payment and request you changed goes back to the original sample data.
      </ConfirmDialog>
    </main>
  )
}

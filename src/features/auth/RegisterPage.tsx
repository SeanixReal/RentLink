import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { MIN_PASSWORD_LENGTH } from '@/domain/common'
import type { Role } from '@/domain/types'
import { HOME } from '@/layout/nav'
import { useApp } from '@/store/AppStore'
import { Banner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { ChoiceGroup, PasswordField, TextField } from '@/ui/Field'
import { Logo } from '@/ui/Logo'
import { ThemeToggle } from '@/ui/ThemeToggle'
import { useDocumentTitle, useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'

export function RegisterPage() {
  useDocumentTitle('Create an account')
  const { me, register } = useApp()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'landlord' | 'tenant'>('tenant')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const justRegistered = useRef(false)

  useFocusFirstInvalid(errors, formRef)

  useEffect(() => {
    if (justRegistered.current && me) {
      toast.push({
        title: 'Account created',
        body: me.role === 'tenant' ? 'Your landlord can now link you to your unit.' : 'Add your first property to get started.',
      })
      justRegistered.current = false
    }
  }, [me, toast])

  if (me) return <Navigate to={HOME[me.role]} replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    setLoading(true)
    justRegistered.current = true
    const result = await register({ name, email, password, contactNumber, role: role as Role })
    setLoading(false)
    if (!result.ok) {
      justRegistered.current = false
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
    }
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
      <section className="pane auth-single" aria-labelledby="register-title">
        <form ref={formRef} className="auth-form__body" onSubmit={onSubmit} noValidate>
          <div className="auth-form__intro">
            <h1 id="register-title" className="auth-title">
              Create your account
            </h1>
            <p className="muted">It takes a minute. Choose the role that matches how you use RentLink.</p>
          </div>

          {formError ? <Banner tone="error">{formError}</Banner> : null}

          <ChoiceGroup
            legend="I am a"
            name="role"
            value={role}
            onChange={(v) => setRole(v as 'landlord' | 'tenant')}
            error={errors.role}
            choices={[
              {
                value: 'tenant',
                title: 'Tenant',
                description: 'See what you owe, get receipts, report problems.',
              },
              {
                value: 'landlord',
                title: 'Landlord / Property Manager',
                description: 'Manage units, tenants, bills and repairs.',
              },
            ]}
          />

          <div className="form-grid">
            <TextField
              label="Full name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              className="span-2"
            />
            <TextField
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <TextField
              label="Contact number"
              type="tel"
              name="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="0917 123 4567"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              error={errors.contactNumber}
            />
            <PasswordField
              label="Password"
              name="new-password"
              autoComplete="new-password"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              className="span-2"
            />
          </div>

          <Button type="submit" variant="primary" block loading={loading}>
            Create account
          </Button>

          <p className="auth-form__alt">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <p className="field__hint">
            Maintenance staff and System Admin accounts are created by the administrator, not by sign-up.
          </p>
        </form>
      </section>
    </main>
  )
}

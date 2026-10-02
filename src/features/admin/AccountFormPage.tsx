import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { MIN_PASSWORD_LENGTH } from '@/domain/common'
import { hasLinkedRecords } from '@/domain/accounts'
import { formatDate } from '@/domain/dates'
import { ROLES, ROLE_LABEL } from '@/domain/types'
import type { Role } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { PasswordField, SelectField, TextField } from '@/ui/Field'
import { PageHeader } from '@/ui/PageHeader'
import { ActiveStamp } from '@/ui/Stamp'
import { useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'

/** Create an account (any role) or edit one: name, contact number, role, and active status (FR-11). */
export function AccountFormPage() {
  const { accountId } = useParams()
  const { db, ix, me, actions } = useApp()
  const toast = useToast()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const isEdit = Boolean(accountId)
  const target = accountId ? ix.account(accountId) : undefined

  const [name, setName] = useState(target?.name ?? '')
  const [email, setEmail] = useState(target?.email ?? '')
  const [contactNumber, setContactNumber] = useState(target?.contactNumber ?? '')
  const [role, setRole] = useState<Role>(target?.role ?? 'staff')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  useFocusFirstInvalid(errors, formRef)

  const back = { to: '/admin/accounts', label: 'Accounts' }

  if (isEdit && !target) return <RecordNotAvailable back={{ to: back.to, label: 'Back to accounts' }} what="account" />

  const isSelf = target?.id === me?.id
  const linked = target ? hasLinkedRecords(db, target) : false
  const roleLocked = Boolean(target) && (isSelf || linked)
  const roleHint = isSelf
    ? 'You can’t change your own role.'
    : linked
      ? 'This account has linked records, so its role can’t change. Deactivate it instead.'
      : isEdit
        ? undefined
        : 'Landlord and Tenant accounts can also register themselves. Staff and Admin accounts are created here.'

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    setLoading(true)
    const result = target
      ? await actions.updateAccount(target.id, { name, contactNumber, role })
      : await actions.createAccount({ name, email, password, contactNumber, role })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    toast.push({
      title: target ? `${result.data.name} updated` : `${result.data.name} added`,
      body: target ? undefined : `A ${ROLE_LABEL[result.data.role]} account was created. Share the temporary password with them.`,
    })
    navigate('/admin/accounts')
  }

  async function setActive(active: boolean) {
    if (!target) return
    const result = await actions.setAccountActive(target.id, active)
    setConfirmOff(false)
    toast.push(
      result.ok
        ? { title: active ? `${target.name} reactivated` : `${target.name} deactivated` }
        : { title: 'Couldn’t update the account', body: result.message, tone: 'error' },
    )
  }

  return (
    <>
      <PageHeader
        back={back}
        eyebrow="User account"
        title={target ? target.name : 'Add an account'}
        meta={target ? `Added ${formatDate(target.createdAt)}` : 'Create a sign-in for a landlord, tenant, maintenance staff member or administrator.'}
        actions={target ? <ActiveStamp active={target.active} /> : undefined}
      />

      <form ref={formRef} className="sheet form-sheet form-sheet--narrow" onSubmit={onSubmit} noValidate aria-label="Account details">
        <div className="form-section">
          {formError ? <Banner tone="error">{formError}</Banner> : null}
          <TextField label="Full name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <TextField
            label="Email address"
            type="email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={isEdit}
            hint={isEdit ? 'The sign-in email can’t be changed.' : undefined}
            error={errors.email}
          />
          <TextField
            label="Contact number"
            type="tel"
            inputMode="tel"
            placeholder="0917 123 4567"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            error={errors.contactNumber}
          />
          <SelectField
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            disabled={roleLocked}
            options={ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))}
            hint={roleHint}
            error={errors.role}
          />
          {!isEdit ? (
            <PasswordField
              label="Temporary password"
              autoComplete="new-password"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters. Share it with the person so they can sign in.`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
          ) : null}
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={loading}>
              {isEdit ? 'Save changes' : 'Create account'}
            </Button>
            <ButtonLink to={back.to}>Cancel</ButtonLink>
          </div>
        </div>

        {target ? (
          <div className="form-section">
            <h2 className="stub__title">Access</h2>
            <p className="muted">
              {target.active
                ? 'This account can sign in. Deactivating blocks sign-in but keeps every record.'
                : 'This account is deactivated and can’t sign in.'}
            </p>
            <div>
              {target.active ? (
                <Button variant="danger" onClick={() => setConfirmOff(true)} disabled={isSelf} title={isSelf ? 'You can’t deactivate your own account' : undefined}>
                  Deactivate account
                </Button>
              ) : (
                <Button onClick={() => setActive(true)}>Reactivate account</Button>
              )}
            </div>
          </div>
        ) : null}
      </form>

      <ConfirmDialog
        open={confirmOff}
        title={`Deactivate ${target?.name}?`}
        confirmLabel="Deactivate account"
        danger
        onConfirm={() => setActive(false)}
        onCancel={() => setConfirmOff(false)}
      >
        They won’t be able to sign in. Their records stay on file, and you can reactivate the account later.
      </ConfirmDialog>
    </>
  )
}

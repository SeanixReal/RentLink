import { useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { activeAgreementForUnit } from '@/domain/access'
import { MIN_PASSWORD_LENGTH } from '@/domain/common'
import { addDays, addMonths, todayISO } from '@/domain/dates'
import { parseAmount } from '@/domain/money'
import { unlinkedTenants } from '@/domain/rentals'
import type { TenantAccountInput } from '@/domain/rentals'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { useLandlordScope } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { ChoiceGroup, MoneyField, PasswordField, SelectField, TextField } from '@/ui/Field'
import { PageHeader } from '@/ui/PageHeader'
import { useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'
import { Building } from 'lucide-react'

/** Add a tenant (new or already registered) and the rental agreement, or edit an existing one. */
export function TenantFormPage() {
  const { agreementId } = useParams()
  const { db, ix, actions } = useApp()
  const scope = useLandlordScope()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const formRef = useRef<HTMLFormElement>(null)

  const editing = agreementId ? ix.agreement(agreementId) : undefined
  const editingRow = editing && scope.tenants.find((t) => t.agreement.id === editing.id)
  const isEdit = Boolean(agreementId)

  const unlinked = useMemo(() => unlinkedTenants(db), [db])
  const presetAccount = params.get('account')
  const startsExisting = !isEdit && unlinked.some((a) => a.id === presetAccount)

  const [mode, setMode] = useState<'new' | 'existing'>(startsExisting ? 'existing' : 'new')
  const [accountId, setAccountId] = useState(startsExisting ? (presetAccount as string) : (unlinked[0]?.id ?? ''))
  const [name, setName] = useState(editingRow?.tenant.name ?? '')
  const [email, setEmail] = useState(editingRow?.tenant.email ?? '')
  const [contactNumber, setContactNumber] = useState(editingRow?.tenant.contactNumber ?? '')
  const [password, setPassword] = useState('')

  const firstProperty = scope.properties[0]
  const [propertyId, setPropertyId] = useState(editingRow?.property.id ?? scope.scoped[0]?.id ?? firstProperty?.id ?? '')
  const [unitId, setUnitId] = useState(editing?.unitId ?? '')
  const [startDate, setStartDate] = useState(editing?.startDate ?? todayISO())
  const [endDate, setEndDate] = useState(editing?.endDate ?? addDays(addMonths(todayISO(), 12), -1))
  const [rent, setRent] = useState(editing ? editing.monthlyRent.toFixed(2) : '')
  const [dueDay, setDueDay] = useState(String(editing?.dueDay ?? 5))
  const [deposit, setDeposit] = useState(editing ? editing.securityDeposit.toFixed(2) : '0.00')
  const [rentTouched, setRentTouched] = useState(isEdit)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  useFocusFirstInvalid(errors, formRef)

  const unitsHere = db.units.filter((u) => u.propertyId === propertyId && u.active)
  const unitOptions = unitsHere.map((u) => {
    const occupant = activeAgreementForUnit(db, u.id)
    const taken = Boolean(occupant) && occupant?.id !== editing?.id
    return { value: u.id, label: taken ? `${u.label} (occupied)` : u.label, disabled: taken }
  })

  const back = { to: '/landlord/rentals', label: 'Tenants & units' }

  if (isEdit && (!editing || !editingRow)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to tenants' }} what="tenant record" />
  }
  if (scope.properties.length === 0) {
    return (
      <>
        <PageHeader back={back} eyebrow="Rental record" title="Add a tenant" />
        <EmptyState
          icon={<Building size={20} strokeWidth={2} />}
          title="Add a property and a unit first"
          action={
            <ButtonLink variant="primary" to="/landlord/rentals?tab=properties">
              Add a property
            </ButtonLink>
          }
        >
          A tenant rents a unit, and units belong to a property.
        </EmptyState>
      </>
    )
  }

  function chooseProperty(id: string) {
    setPropertyId(id)
    setUnitId('')
    if (!rentTouched) setRent('')
  }

  function chooseUnit(id: string) {
    setUnitId(id)
    const unit = ix.unit(id)
    if (unit && !rentTouched) setRent(unit.monthlyRent.toFixed(2))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    const monthlyRent = parseAmount(rent)
    const securityDeposit = parseAmount(deposit)
    const local: Record<string, string> = {}
    if (!Number.isFinite(monthlyRent)) local.monthlyRent = 'Enter the monthly rent in pesos, for example 7500.00.'
    if (!Number.isFinite(securityDeposit)) local.securityDeposit = 'Enter the deposit in pesos, or 0.00 for none.'
    if (Object.keys(local).length) {
      setErrors(local)
      return
    }
    const agreement = { unitId, startDate, endDate, monthlyRent, dueDay: Number(dueDay), securityDeposit }
    setLoading(true)
    const result =
      isEdit && editing
        ? await actions.updateTenant(editing.id, { ...agreement, name, contactNumber })
        : await actions.addTenant(
            (mode === 'new'
              ? { mode: 'new', name, email, contactNumber, password }
              : { mode: 'existing', accountId }) as TenantAccountInput,
            agreement,
          )
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    const tenantName = ix.account(result.data.tenantId)?.name ?? name
    toast.push({
      title: isEdit ? `${tenantName}’s record updated` : `${tenantName} added`,
      body: isEdit ? undefined : 'Generate their first bill when you are ready.',
    })
    navigate('/landlord/rentals')
  }

  return (
    <>
      <PageHeader
        back={back}
        eyebrow="Rental record"
        title={isEdit ? `Edit ${editingRow?.tenant.name}` : 'Add a tenant'}
        meta={isEdit ? `${editingRow?.unit.label} · ${editingRow?.property.name}` : 'Register the tenant and link them to a unit in one step.'}
      />

      <form ref={formRef} className="sheet form-sheet" onSubmit={onSubmit} noValidate aria-label="Tenant and rental agreement">
        {formError ? (
          <div className="form-section">
            <Banner tone="error">{formError}</Banner>
          </div>
        ) : null}

        <div className="form-section">
          <h2 className="stub__title">Tenant account</h2>
          {!isEdit ? (
            <ChoiceGroup
              legend="Account"
              name="mode"
              value={mode}
              onChange={(v) => setMode(v as 'new' | 'existing')}
              choices={[
                { value: 'new', title: 'Create a new account', description: 'You set a temporary password and share it with the tenant.' },
                {
                  value: 'existing',
                  title: 'Use a registered account',
                  description: unlinked.length ? `${unlinked.length} registered ${unlinked.length === 1 ? 'tenant isn’t' : 'tenants aren’t'} linked to a unit yet.` : 'No unlinked tenant accounts right now.',
                },
              ]}
            />
          ) : null}

          {!isEdit && mode === 'existing' ? (
            unlinked.length === 0 ? (
              <Banner tone="info">No registered tenant is waiting to be linked. Create a new account instead.</Banner>
            ) : (
              <SelectField
                label="Registered tenant"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                options={unlinked.map((a) => ({ value: a.id, label: `${a.name} · ${a.email}` }))}
                error={errors.accountId}
              />
            )
          ) : (
            <div className="form-grid">
              <TextField label="Full name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
              <TextField
                label="Contact number"
                type="tel"
                inputMode="tel"
                placeholder="0917 123 4567"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                error={errors.contactNumber}
              />
              <TextField
                label="Email address"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={isEdit}
                hint={isEdit ? 'The sign-in email can only be changed by the System Admin.' : undefined}
                error={errors.email}
              />
              {!isEdit ? (
                <PasswordField
                  label="Temporary password"
                  autoComplete="new-password"
                  hint={`At least ${MIN_PASSWORD_LENGTH} characters. The tenant can use it to sign in.`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                />
              ) : null}
            </div>
          )}
        </div>

        <div className="form-section">
          <h2 className="stub__title">Rental agreement</h2>
          <div className="form-grid">
            <SelectField
              label="Property"
              value={propertyId}
              onChange={(e) => chooseProperty(e.target.value)}
              options={scope.properties.map((p) => ({ value: p.id, label: p.name }))}
            />
            <SelectField
              label="Unit"
              value={unitId}
              onChange={(e) => chooseUnit(e.target.value)}
              placeholder="Choose a unit"
              options={unitOptions}
              error={errors.unitId}
              hint={unitsHere.length === 0 ? 'This property has no units yet. Add one on the Units tab.' : undefined}
            />
            <TextField label="Lease starts" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} error={errors.startDate} />
            <TextField label="Lease ends" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} error={errors.endDate} />
            <MoneyField
              label="Monthly rent"
              value={rent}
              onChange={(e) => {
                setRent(e.target.value)
                setRentTouched(true)
              }}
              error={errors.monthlyRent}
            />
            <SelectField
              label="Rent is due on day"
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
              options={Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}` }))}
              hint="Each month, from 1 to 28."
              error={errors.dueDay}
            />
            <MoneyField label="Security deposit" value={deposit} onChange={(e) => setDeposit(e.target.value)} error={errors.securityDeposit} hint="Enter 0.00 if there is none." />
          </div>
        </div>

        <div className="form-section">
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={loading}>
              {isEdit ? 'Save changes' : 'Add tenant'}
            </Button>
            <ButtonLink to={back.to}>Cancel</ButtonLink>
          </div>
        </div>
      </form>
    </>
  )
}

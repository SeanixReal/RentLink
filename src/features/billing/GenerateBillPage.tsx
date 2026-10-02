import { useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Users } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { addMonths, dueDateFor, monthKey, nowISO, todayISO } from '@/domain/dates'
import { formatPeso, parseAmount } from '@/domain/money'
import type { DB } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { useLandlordScope } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { MoneyField, SelectField, TextField } from '@/ui/Field'
import { PageHeader } from '@/ui/PageHeader'
import { useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'
import { Statement } from './Statement'

/** First month, from this one forward, that this tenant has no bill for. */
function firstOpenPeriod(db: DB, agreementId: string): string {
  const taken = new Set(db.bills.filter((b) => b.agreementId === agreementId).map((b) => b.period))
  let period = monthKey(todayISO())
  for (let i = 0; i < 36 && taken.has(period); i++) period = monthKey(addMonths(`${period}-01`, 1))
  return period
}

export function GenerateBillPage() {
  const { db, actions } = useApp()
  const scope = useLandlordScope()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const formRef = useRef<HTMLFormElement>(null)

  const active = useMemo(() => scope.tenants.filter((t) => t.agreement.active), [scope.tenants])
  const requested = params.get('agreement')
  const startId = active.find((t) => t.agreement.id === requested)?.agreement.id ?? active[0]?.agreement.id ?? ''

  const defaultsFor = (agreementId: string) => {
    const row = active.find((t) => t.agreement.id === agreementId)
    const period = row ? firstOpenPeriod(db, agreementId) : monthKey(todayISO())
    return {
      period,
      amount: row ? row.agreement.monthlyRent.toFixed(2) : '',
      dueDate: row ? dueDateFor(period, row.agreement.dueDay) : '',
    }
  }

  const [agreementId, setAgreementId] = useState(startId)
  const [initial] = useState(() => defaultsFor(startId))
  const [period, setPeriod] = useState(initial.period)
  const [amount, setAmount] = useState(initial.amount)
  const [dueDate, setDueDate] = useState(initial.dueDate)
  const [touched, setTouched] = useState({ amount: false, dueDate: false })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useFocusFirstInvalid(errors, formRef)

  const row = active.find((t) => t.agreement.id === agreementId)

  function chooseTenant(id: string) {
    const d = defaultsFor(id)
    setAgreementId(id)
    setPeriod(d.period)
    setAmount(d.amount)
    setDueDate(d.dueDate)
    setTouched({ amount: false, dueDate: false })
    setErrors({})
  }

  function choosePeriod(next: string) {
    setPeriod(next)
    if (row && !touched.dueDate && /^\d{4}-\d{2}$/.test(next)) setDueDate(dueDateFor(next, row.agreement.dueDay))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    const amountDue = parseAmount(amount)
    if (!Number.isFinite(amountDue)) {
      setErrors({ amountDue: 'Enter the amount due in pesos, for example 7500.00.' })
      return
    }
    setLoading(true)
    const result = await actions.generateBill({ agreementId, period, amountDue, dueDate })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    toast.push({
      title: `Bill ${result.data.billNo} issued to ${row?.tenant.name ?? 'the tenant'}`,
      body: 'It shows as Unpaid on their account until you confirm payment.',
    })
    navigate(`/landlord/billing/${result.data.id}`)
  }

  const parsed = parseAmount(amount)
  const preview = {
    billNo: 'Draft',
    period: /^\d{4}-\d{2}$/.test(period) ? period : monthKey(todayISO()),
    amountDue: Number.isFinite(parsed) ? parsed : 0,
    dueDate: dueDate || todayISO(),
    issuedAt: nowISO(),
    paymentId: null,
  }

  const back = { to: '/landlord/billing', label: 'Billing & payments' }

  if (active.length === 0) {
    return (
      <>
        <PageHeader back={back} eyebrow="New bill" title="Generate a bill" />
        <EmptyState
          icon={<Users size={20} strokeWidth={2} />}
          title="No tenants to bill yet"
          action={
            <ButtonLink variant="primary" to="/landlord/rentals/tenants/new">
              Add a tenant
            </ButtonLink>
          }
        >
          A bill belongs to a tenant’s rental, so add a tenant to a unit first.
        </EmptyState>
      </>
    )
  }

  return (
    <>
      <PageHeader
        back={back}
        eyebrow="New bill"
        title="Generate a bill"
        meta="Fill in the billing period, amount and due date. The preview shows what the tenant will see."
      />

      <div className="split">
        <form ref={formRef} className="sheet form-sheet" onSubmit={onSubmit} noValidate aria-label="Bill details">
          <div className="form-section">
            {formError ? <Banner tone="error">{formError}</Banner> : null}
            <SelectField
              label="Tenant"
              value={agreementId}
              onChange={(e) => chooseTenant(e.target.value)}
              options={active.map((t) => ({ value: t.agreement.id, label: `${t.tenant.name} · ${t.unit.label}` }))}
              error={errors.agreementId}
              hint={row ? `${row.property.name} · ${formatPeso(row.agreement.monthlyRent)} a month` : undefined}
            />
            <TextField
              label="Billing period"
              type="month"
              value={period}
              onChange={(e) => choosePeriod(e.target.value)}
              placeholder="YYYY-MM"
              error={errors.period}
            />
            <MoneyField
              label="Amount due"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                setTouched((t) => ({ ...t, amount: true }))
              }}
              error={errors.amountDue}
            />
            <TextField
              label="Due date"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value)
                setTouched((t) => ({ ...t, dueDate: true }))
              }}
              error={errors.dueDate}
            />
            <div className="form-actions">
              <Button type="submit" variant="primary" loading={loading}>
                Issue bill
              </Button>
              <ButtonLink to={back.to}>Cancel</ButtonLink>
            </div>
          </div>
        </form>

        {row ? (
          <div className="split__preview" aria-label="Statement preview">
            <p className="split__caption">Preview</p>
            <Statement
              draft
              bill={preview}
              tenant={row.tenant}
              unit={row.unit}
              property={row.property}
              tearLabel="Landlord’s stub"
              stub={
                <section className="stub">
                  <h2 className="stub__title">Landlord’s stub</h2>
                  <p className="muted">
                    Once this bill is issued, record the tenant’s payment here. Confirming it marks the bill Paid and
                    creates the receipt.
                  </p>
                </section>
              }
            />
          </div>
        ) : null}
      </div>
    </>
  )
}

import { useMemo, useState } from 'react'
import { Printer, Receipt as ReceiptIcon, Search } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate, periodLabel } from '@/domain/dates'
import { formatPeso } from '@/domain/money'
import type { Payment } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { useLandlordScope, useTenantScope } from '@/store/scopes'
import { Button, ButtonLink } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { SelectField, TextField } from '@/ui/Field'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { Money } from '@/ui/Money'
import { PageHeader } from '@/ui/PageHeader'
import { ActiveStamp } from '@/ui/Stamp'

interface Row {
  payment: Payment
  tenantName: string
  unitLabel: string
  period: string
}

interface ListProps {
  role: 'landlord' | 'tenant'
  payments: Payment[]
}

function PaymentHistory({ role, payments }: ListProps) {
  const { ix } = useApp()
  const [tenantId, setTenantId] = useState('all')
  const [period, setPeriod] = useState('all')
  const [query, setQuery] = useState('')

  const rows = useMemo<Row[]>(
    () =>
      payments.map((payment) => {
        const bill = ix.bill(payment.billId)
        return {
          payment,
          tenantName: ix.account(payment.tenantId)?.name ?? 'Unknown tenant',
          unitLabel: (bill && ix.unit(bill.unitId)?.label) ?? '',
          period: bill?.period ?? '',
        }
      }),
    [payments, ix],
  )
  const tenants = useMemo(
    () =>
      [...new Map(rows.map((r) => [r.payment.tenantId, r.tenantName])).entries()].sort((a, b) =>
        a[1].localeCompare(b[1]),
      ),
    [rows],
  )
  const periods = useMemo(() => [...new Set(rows.map((r) => r.period))].filter(Boolean).sort().reverse(), [rows])

  const q = query.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      (tenantId === 'all' || r.payment.tenantId === tenantId) &&
      (period === 'all' || r.period === period) &&
      (q === '' ||
        r.payment.receiptNo.toLowerCase().includes(q) ||
        r.payment.reference.toLowerCase().includes(q) ||
        r.tenantName.toLowerCase().includes(q)),
  )
  const total = filtered.reduce((sum, r) => sum + r.payment.amount, 0)
  const base = `/${role}/receipts`

  const columns: Column<Row>[] = [
    {
      key: 'no',
      header: 'Receipt no.',
      primary: true,
      render: (r) => (
        <Link className="ledger__primary mono nowrap" to={`${base}/${r.payment.id}`}>
          {r.payment.receiptNo}
        </Link>
      ),
    },
    { key: 'date', header: 'Date paid', nowrap: true, render: (r) => formatDate(r.payment.datePaid) },
    ...(role === 'landlord'
      ? [
          {
            key: 'tenant',
            header: 'Tenant',
            render: (r: Row) => (
              <>
                <span className="ledger__primary">{r.tenantName}</span>
                <span className="ledger__sub">{r.unitLabel}</span>
              </>
            ),
          } satisfies Column<Row>,
        ]
      : []),
    { key: 'period', header: 'Billing period', low: true, render: (r) => (r.period ? periodLabel(r.period) : '') },
    { key: 'method', header: 'Method', low: true, render: (r) => r.payment.method },
    {
      key: 'ref',
      header: 'Reference',
      render: (r) => (r.payment.reference ? <span className="mono">{r.payment.reference}</span> : <span className="muted">None</span>),
    },
    { key: 'amount', header: 'Amount', numeric: true, render: (r) => <Money value={r.payment.amount} /> },
    { key: 'status', header: 'Status', lower: true, render: () => <ActiveStamp active quiet activeLabel="Confirmed" /> },
    {
      key: 'open',
      header: 'Open',
      actions: true,
      lower: true,
      render: (r) => (
        <ButtonLink size="sm" to={`${base}/${r.payment.id}`}>
          Open receipt
        </ButtonLink>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Payment history"
        meta={
          role === 'landlord'
            ? 'Every payment you have confirmed, with its receipt.'
            : 'Every payment your landlord has confirmed, with its receipt.'
        }
        actions={
          payments.length > 0 ? (
            <Button icon={<Printer size={16} aria-hidden="true" />} onClick={() => window.print()}>
              Print list
            </Button>
          ) : undefined
        }
      />

      {payments.length === 0 ? (
        <EmptyState
          icon={<ReceiptIcon size={20} strokeWidth={2} />}
          title="No confirmed payments yet"
          action={
            <ButtonLink variant="primary" to={role === 'landlord' ? '/landlord/billing' : '/tenant/bills'}>
              {role === 'landlord' ? 'Go to billing' : 'See my bills'}
            </ButtonLink>
          }
        >
          {role === 'landlord'
            ? 'When you confirm a tenant’s payment on a bill, its receipt appears here for both of you.'
            : 'When your landlord confirms a payment, the receipt appears here.'}
        </EmptyState>
      ) : (
        <section className="stack" aria-label="Payments">
          <div className="toolbar">
            {role === 'landlord' ? (
              <SelectField
                className="toolbar__field"
                label="Tenant"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                options={[{ value: 'all', label: 'All tenants' }, ...tenants.map(([id, name]) => ({ value: id, label: name }))]}
              />
            ) : null}
            <SelectField
              className="toolbar__field"
              label="Billing period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              options={[{ value: 'all', label: 'All periods' }, ...periods.map((p) => ({ value: p, label: periodLabel(p) }))]}
            />
            <TextField
              className="toolbar__field toolbar__search"
              label="Search"
              type="search"
              placeholder="Receipt no. or reference"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>

          <p className="muted" role="status">
            {filtered.length} {filtered.length === 1 ? 'payment' : 'payments'} · {formatPeso(total)} received
          </p>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={2} />}
              title="No payments match"
              action={
                <Button
                  onClick={() => {
                    setTenantId('all')
                    setPeriod('all')
                    setQuery('')
                  }}
                >
                  Clear filters
                </Button>
              }
            >
              Try a different tenant, period or search.
            </EmptyState>
          ) : (
            <Ledger
              rows={filtered}
              columns={columns}
              getKey={(r) => r.payment.id}
              caption="Confirmed payments"
              totals={{
                label: `Total received, ${filtered.length} ${filtered.length === 1 ? 'payment' : 'payments'}`,
                values: { amount: <Money value={total} /> },
              }}
            />
          )}
        </section>
      )}
    </>
  )
}

export function LandlordPaymentHistory() {
  const scope = useLandlordScope()
  return <PaymentHistory role="landlord" payments={scope.payments} />
}

export function TenantPaymentHistory() {
  const scope = useTenantScope()
  return <PaymentHistory role="tenant" payments={scope.payments} />
}

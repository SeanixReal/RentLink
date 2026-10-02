import { useMemo, useState } from 'react'
import { Plus, ReceiptText, Search } from 'lucide-react'
import { Link } from 'react-router'
import { billStatus, dueNote } from '@/domain/billing'
import { formatDate, periodLabel, todayISO } from '@/domain/dates'
import { formatPeso } from '@/domain/money'
import type { Bill, BillStatus } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { useLandlordScope } from '@/store/scopes'
import { ButtonLink, Button } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { SelectField, TextField } from '@/ui/Field'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { Money } from '@/ui/Money'
import { PageHeader } from '@/ui/PageHeader'
import { Segmented } from '@/ui/Segmented'
import { Serial } from '@/ui/Serial'
import { BillChip } from '@/ui/Chip'

type Filter = 'all' | 'Unpaid' | 'Overdue' | 'Paid'

interface Row {
  bill: Bill
  status: BillStatus
  tenantName: string
  unitLabel: string
  propertyName: string
}

const PAGE = 25
const ORDER: Record<BillStatus, number> = { Overdue: 0, Unpaid: 1, Paid: 2 }

export function BillingPage() {
  const { ix } = useApp()
  const scope = useLandlordScope()
  const [filter, setFilter] = useState<Filter>('all')
  const [period, setPeriod] = useState('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const today = todayISO()
  const rows = useMemo<Row[]>(
    () =>
      scope.bills
        .map((bill) => ({
          bill,
          status: billStatus(bill, today),
          tenantName: ix.account(bill.tenantId)?.name ?? 'Unknown tenant',
          unitLabel: ix.unit(bill.unitId)?.label ?? '',
          propertyName: ix.property(bill.propertyId)?.name ?? '',
        }))
        .sort(
          (a, b) =>
            ORDER[a.status] - ORDER[b.status] ||
            (a.status === 'Paid' ? b.bill.dueDate.localeCompare(a.bill.dueDate) : a.bill.dueDate.localeCompare(b.bill.dueDate)),
        ),
    [scope.bills, ix, today],
  )

  const periods = useMemo(() => [...new Set(rows.map((r) => r.bill.period))].sort().reverse(), [rows])
  const counts = useMemo(() => {
    const c = { all: rows.length, Unpaid: 0, Overdue: 0, Paid: 0 }
    for (const r of rows) c[r.status]++
    return c
  }, [rows])

  const q = query.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      (filter === 'all' || r.status === filter) &&
      (period === 'all' || r.bill.period === period) &&
      (q === '' ||
        r.tenantName.toLowerCase().includes(q) ||
        r.unitLabel.toLowerCase().includes(q) ||
        r.bill.billNo.toLowerCase().includes(q)),
  )
  const visible = filtered.slice(0, limit)
  const outstanding = filtered.filter((r) => r.status !== 'Paid').reduce((sum, r) => sum + r.bill.amountDue, 0)
  const billed = filtered.reduce((sum, r) => sum + r.bill.amountDue, 0)

  const columns: Column<Row>[] = [
    {
      key: 'tenant',
      header: 'Tenant',
      primary: true,
      render: (r) => (
        <>
          <Link className="ledger__primary" to={`/landlord/billing/${r.bill.id}`}>
            {r.tenantName}
          </Link>
          <span className="ledger__sub">
            {r.unitLabel} · {r.propertyName}
          </span>
        </>
      ),
    },
    { key: 'no', header: 'Bill no.', lower: true, render: (r) => <Serial>{r.bill.billNo}</Serial> },
    { key: 'period', header: 'Period', low: true, nowrap: true, render: (r) => periodLabel(r.bill.period) },
    {
      key: 'due',
      header: 'Due',
      nowrap: true,
      render: (r) => (
        <>
          <span className="ledger__primary">{formatDate(r.bill.dueDate)}</span>
          <span className="ledger__sub">{dueNote(r.bill, today)}</span>
        </>
      ),
    },
    { key: 'amount', header: 'Amount', numeric: true, render: (r) => <Money value={r.bill.amountDue} /> },
    { key: 'status', header: 'Status', render: (r) => <BillChip status={r.status} quiet /> },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (r) =>
        r.status === 'Paid' ? (
          <ButtonLink size="sm" to={`/landlord/billing/${r.bill.id}`}>
            View bill
          </ButtonLink>
        ) : (
          <ButtonLink size="sm" to={`/landlord/billing/${r.bill.id}`}>
            Record payment
          </ButtonLink>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Billing"
        meta="Issue rent bills and confirm payments as tenants pay."
        actions={
          <ButtonLink variant="primary" to="/landlord/billing/new" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />}>
            Generate bill
          </ButtonLink>
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={<ReceiptText size={20} strokeWidth={2} />}
          title="No bills yet"
          steps={['Add a property, its units and a tenant.', 'Generate a bill with the billing period, amount and due date.', 'When the tenant pays, confirm the payment to create the receipt.']}
          action={
            <ButtonLink variant="primary" to={scope.tenants.length ? '/landlord/billing/new' : '/landlord/rentals'}>
              {scope.tenants.length ? 'Generate the first bill' : 'Go to tenants & units'}
            </ButtonLink>
          }
        >
          Bills you issue show up here with their status.
        </EmptyState>
      ) : (
        <section className="stack" aria-label="Bills">
          <div className="toolbar">
            <Segmented<Filter>
              label="Filter by status"
              value={filter}
              onChange={(v) => {
                setFilter(v)
                setLimit(PAGE)
              }}
              options={[
                { value: 'all', label: 'All', count: counts.all },
                { value: 'Overdue', label: 'Overdue', count: counts.Overdue },
                { value: 'Unpaid', label: 'Unpaid', count: counts.Unpaid },
                { value: 'Paid', label: 'Paid', count: counts.Paid },
              ]}
            />
            <SelectField
              className="toolbar__field"
              label="Billing period"
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value)
                setLimit(PAGE)
              }}
              options={[{ value: 'all', label: 'All periods' }, ...periods.map((p) => ({ value: p, label: periodLabel(p) }))]}
            />
            <TextField
              className="toolbar__field toolbar__search"
              label="Search"
              type="search"
              placeholder="Tenant, unit or bill no."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setLimit(PAGE)
              }}
              autoComplete="off"
            />
          </div>

          <p className="muted" role="status">
            {filtered.length} {filtered.length === 1 ? 'bill' : 'bills'}
            {outstanding > 0 ? <> · {formatPeso(outstanding)} outstanding</> : null}
          </p>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={2} />}
              title="No bills match"
              action={
                <Button
                  onClick={() => {
                    setFilter('all')
                    setPeriod('all')
                    setQuery('')
                  }}
                >
                  Clear filters
                </Button>
              }
            >
              Try a different status, period or search.
            </EmptyState>
          ) : (
            <>
              <Ledger
                rows={visible}
                columns={columns}
                getKey={(r) => r.bill.id}
                caption="Rent bills"
                totals={{
                  label: `Total billed, all ${filtered.length} ${filtered.length === 1 ? 'bill' : 'bills'} in this view`,
                  values: { amount: <Money value={billed} /> },
                }}
              />
              {filtered.length > visible.length ? (
                <div className="center">
                  <Button onClick={() => setLimit((n) => n + PAGE)}>
                    Show more ({filtered.length - visible.length} left)
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      )}
    </>
  )
}

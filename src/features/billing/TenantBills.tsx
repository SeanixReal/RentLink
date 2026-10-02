import { useMemo, useState } from 'react'
import { Phone, Receipt, ReceiptText } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { canViewBill } from '@/domain/access'
import { billStatus, dueNote } from '@/domain/billing'
import { formatDate, formatDateTime, periodLabel, todayISO } from '@/domain/dates'
import { formatPeso } from '@/domain/money'
import type { Account, Bill, BillStatus, Payment } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { useTenantScope } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { ButtonLink } from '@/ui/Button'
import { Leader } from '@/ui/Document'
import { EmptyState } from '@/ui/EmptyState'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { Money } from '@/ui/Money'
import { PageHeader } from '@/ui/PageHeader'
import { Segmented } from '@/ui/Segmented'
import { Serial } from '@/ui/Serial'
import { BillStamp } from '@/ui/Stamp'
import { Statement } from './Statement'

/** The tenant's stub on an open bill: how to pay, with no payment button. RentLink never moves money. */
export function HowToPayStub({ landlord }: { landlord?: Account }) {
  return (
    <section className="stub" aria-label="How to pay">
      <h2 className="stub__title">How to pay</h2>
      <p>
        RentLink doesn’t take payments. Pay your landlord directly, for example by cash, GCash or bank transfer. When they
        confirm it, this bill turns Paid and your receipt appears here.
      </p>
      <p className="muted">Keep your payment reference number in case anything needs checking.</p>
      {landlord ? (
        <div className="leaders">
          <Leader label="Your landlord">{landlord.name}</Leader>
          <Leader label="Contact">
            <a href={`tel:${landlord.contactNumber.replace(/[^\d+]/g, '')}`} className="inline-link">
              <Phone size={14} aria-hidden="true" /> {landlord.contactNumber}
            </a>
          </Leader>
        </div>
      ) : null}
    </section>
  )
}

/** The tenant's stub on a paid bill: the confirmed payment and its receipt. */
export function PaidStub({ payment }: { payment: Payment }) {
  const { ix } = useApp()
  return (
    <section className="stub" aria-label="Payment confirmed">
      <h2 className="stub__title">Payment confirmed</h2>
      <div className="leaders">
        <Leader label="Receipt number">
          <Serial>{payment.receiptNo}</Serial>
        </Leader>
        <Leader label="Date paid">{formatDate(payment.datePaid)}</Leader>
        <Leader label="Amount received">{formatPeso(payment.amount)}</Leader>
        <Leader label="Method">{payment.method}</Leader>
        {payment.reference ? (
          <Leader label="Reference">
            <span className="mono">{payment.reference}</span>
          </Leader>
        ) : null}
        <Leader label="Confirmed by">
          {ix.account(payment.confirmedBy)?.name}
          <span className="leader__sub">{formatDateTime(payment.confirmedAt)}</span>
        </Leader>
      </div>
      <div>
        <ButtonLink to={`/tenant/receipts/${payment.id}`} variant="primary" icon={<Receipt size={16} aria-hidden="true" />}>
          Open receipt
        </ButtonLink>
      </div>
    </section>
  )
}

type Filter = 'pay' | 'paid' | 'all'

export function TenantBillsPage() {
  const scope = useTenantScope()
  const [filter, setFilter] = useState<Filter>('pay')
  const today = todayISO()

  const counts = useMemo(
    () => ({
      pay: scope.bills.filter((b) => !b.paymentId).length,
      paid: scope.bills.filter((b) => b.paymentId).length,
      all: scope.bills.length,
    }),
    [scope.bills],
  )
  const rows = scope.bills
    .filter((b) => filter === 'all' || (filter === 'pay') === !b.paymentId)
    .sort((a, b) => (filter === 'pay' ? a.dueDate.localeCompare(b.dueDate) : b.dueDate.localeCompare(a.dueDate)))
  const balance = scope.bills.filter((b) => !b.paymentId).reduce((sum, b) => sum + b.amountDue, 0)

  const columns: Column<Bill>[] = [
    {
      key: 'period',
      header: 'Billing period',
      primary: true,
      render: (b) => (
        <>
          <Link className="ledger__primary" to={`/tenant/bills/${b.id}`}>
            {periodLabel(b.period)}
          </Link>
          <Serial className="ledger__sub">{b.billNo}</Serial>
        </>
      ),
    },
    {
      key: 'due',
      header: 'Due',
      render: (b) => (
        <>
          <span className="ledger__primary">{formatDate(b.dueDate)}</span>
          <span className="ledger__sub">{dueNote(b, today)}</span>
        </>
      ),
    },
    { key: 'amount', header: 'Amount', numeric: true, render: (b) => <Money value={b.amountDue} /> },
    { key: 'status', header: 'Status', render: (b) => <BillStamp status={billStatus(b, today) as BillStatus} quiet /> },
    {
      key: 'open',
      header: 'Open',
      actions: true,
      render: (b) => (
        <ButtonLink size="sm" to={`/tenant/bills/${b.id}`}>
          View bill
        </ButtonLink>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="My bills"
        meta={balance > 0 ? `You owe ${formatPeso(balance)} in total.` : 'You’re all paid up.'}
      />
      {!scope.unit && scope.bills.length === 0 ? (
        <Banner tone="warn" title="Your account isn’t linked to a unit yet">
          Bills appear here once your landlord links your account to your unit.
        </Banner>
      ) : scope.bills.length === 0 ? (
        <EmptyState icon={<ReceiptText size={20} strokeWidth={2} />} title="No bills yet">
          Your landlord hasn’t issued a bill. When they do, the amount and due date show up here.
        </EmptyState>
      ) : (
        <section className="stack" aria-label="Bills">
          <div className="toolbar">
            <Segmented<Filter>
              label="Filter bills"
              className="seg--3"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'pay', label: 'To pay', count: counts.pay },
                { value: 'paid', label: 'Paid', count: counts.paid },
                { value: 'all', label: 'All', count: counts.all },
              ]}
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState icon={<ReceiptText size={20} strokeWidth={2} />} title={filter === 'pay' ? 'Nothing to pay' : 'Nothing here'}>
              {filter === 'pay' ? 'Every bill you’ve been given is paid.' : 'No bills match this view.'}
            </EmptyState>
          ) : (
            <Ledger rows={rows} columns={columns} getKey={(b) => b.id} caption="Your bills" />
          )}
        </section>
      )}
    </>
  )
}

export function TenantBillPage() {
  const { billId } = useParams()
  const { db, ix, me } = useApp()
  const scope = useTenantScope()
  const bill = billId ? ix.bill(billId) : undefined
  const unit = bill && ix.unit(bill.unitId)
  const property = bill && ix.property(bill.propertyId)
  const payment = bill?.paymentId ? ix.payment(bill.paymentId) : undefined
  const back = { to: '/tenant/bills', label: 'My bills' }

  if (!bill || !unit || !property || !canViewBill(db, me as Account, bill)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to my bills' }} what="bill" />
  }

  return (
    <>
      <PageHeader back={back} eyebrow="Statement" title={`${periodLabel(bill.period)} rent`} meta={`${unit.label} · ${property.name}`} />
      <Statement
        bill={bill}
        tenant={me as Account}
        unit={unit}
        property={property}
        payment={payment}
        tearLabel={payment ? 'Stub detached' : 'How to pay'}
        stub={payment ? <PaidStub payment={payment} /> : <HowToPayStub landlord={scope.landlord} />}
      />
    </>
  )
}

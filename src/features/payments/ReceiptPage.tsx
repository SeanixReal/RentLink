import { Printer } from 'lucide-react'
import { useParams } from 'react-router'
import { canViewPayment } from '@/domain/access'
import { formatDate } from '@/domain/dates'
import type { Account } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { Button } from '@/ui/Button'
import { PageHeader } from '@/ui/PageHeader'
import { Serial } from '@/ui/Serial'
import { Receipt } from './Receipt'

export function ReceiptPage({ role }: { role: 'landlord' | 'tenant' }) {
  const { paymentId } = useParams()
  const { db, ix, me } = useApp()
  const payment = paymentId ? ix.payment(paymentId) : undefined
  const bill = payment && ix.bill(payment.billId)
  const tenant = payment && ix.account(payment.tenantId)
  const unit = bill && ix.unit(bill.unitId)
  const property = payment && ix.property(payment.propertyId)
  const back = { to: `/${role}/payments`, label: 'Payment history' }

  if (!payment || !bill || !tenant || !unit || !property || !canViewPayment(db, me as Account, payment)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to payment history' }} what="receipt" />
  }

  return (
    <>
      <PageHeader
        back={back}
        eyebrow="Receipt"
        title="Payment receipt"
        meta={
          <>
            <Serial>{payment.receiptNo}</Serial> · Paid {formatDate(payment.datePaid)} by {tenant.name}
          </>
        }
        actions={
          <Button variant="primary" icon={<Printer size={16} aria-hidden="true" />} onClick={() => window.print()}>
            Print receipt
          </Button>
        }
      />
      <Receipt
        payment={payment}
        bill={bill}
        tenant={tenant}
        unit={unit}
        property={property}
        copy={role}
        confirmedBy={ix.account(payment.confirmedBy)?.name ?? 'the landlord'}
      />
    </>
  )
}

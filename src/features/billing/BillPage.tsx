import { useState } from 'react'
import { Printer } from 'lucide-react'
import { useParams } from 'react-router'
import { canViewBill } from '@/domain/access'
import { periodLabel } from '@/domain/dates'
import type { Account } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { Button } from '@/ui/Button'
import { PageHeader } from '@/ui/PageHeader'
import { ConfirmPaymentStub } from './ConfirmPaymentStub'
import { Statement } from './Statement'

/** Landlord's view of one bill: the statement, with its stub as the payment confirmation form. */
export function LandlordBillPage() {
  const { billId } = useParams()
  const { db, ix, me } = useApp()
  const [landStamp, setLandStamp] = useState(false)
  const bill = billId ? ix.bill(billId) : undefined
  const tenant = bill && ix.account(bill.tenantId)
  const unit = bill && ix.unit(bill.unitId)
  const property = bill && ix.property(bill.propertyId)
  const payment = bill?.paymentId ? ix.payment(bill.paymentId) : undefined
  const back = { to: '/landlord/billing', label: 'Billing & payments' }

  if (!bill || !tenant || !unit || !property || !canViewBill(db, me as Account, bill)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to billing' }} what="bill" />
  }

  return (
    <>
      <PageHeader
        back={back}
        eyebrow="Bill"
        title={`${periodLabel(bill.period)} rent for ${tenant.name}`}
        meta={`${unit.label} · ${property.name}`}
        actions={
          <Button icon={<Printer size={16} aria-hidden="true" />} onClick={() => window.print()}>
            Print statement
          </Button>
        }
      />
      <Statement
        bill={bill}
        tenant={tenant}
        unit={unit}
        property={property}
        payment={payment}
        landStamp={landStamp}
        tearLabel="Landlord’s stub"
        stub={<ConfirmPaymentStub key={bill.id} bill={bill} payment={payment} onConfirmed={() => setLandStamp(true)} />}
      />
    </>
  )
}

import type { CSSProperties, ReactNode } from 'react'
import { billStatus, dueNote } from '@/domain/billing'
import { formatDate, formatDateLong, periodLabel, periodRange } from '@/domain/dates'
import type { Account, Bill, Payment, Property, Unit } from '@/domain/types'
import { Band, Box, PaidStamp, Perforation, Strip } from '@/ui/Document'
import { Money } from '@/ui/Money'
import { BillStamp } from '@/ui/Stamp'

interface StatementProps {
  bill: Pick<Bill, 'billNo' | 'period' | 'amountDue' | 'dueDate' | 'issuedAt' | 'paymentId'>
  tenant: Account
  unit: Unit
  property: Property
  payment?: Payment
  /** The stub region below the tear line. */
  stub: ReactNode
  tearLabel?: string
  /** True while composing a bill that has not been issued yet. */
  draft?: boolean
  /** Plays the stamp-landing motion (only right after a payment is confirmed). */
  landStamp?: boolean
  /** Dashboard form: amount and due date lead, no billed-to block. */
  compact?: boolean
  /** How many other open bills lie under this one. Each shows as another sheet edge. */
  stackedUnder?: number
}

/** Sheet edges for a pile of paper: one copy under the top sheet, plus one per other open bill (up to three). */
function stackShadow(extra: number): string {
  const layers = ['0 1px 0 var(--edge)']
  for (let k = 0; k <= Math.min(Math.max(extra, 0), 3); k++) {
    layers.push(`0 ${3 + 3 * k}px 0 -${1 + k}px var(--stock)`, `0 ${4 + 3 * k}px 0 -${1 + k}px var(--edge)`)
  }
  return layers.join(', ')
}

/**
 * A bill rendered as a printed statement of account: ink band, billed-to block,
 * boxed fields, a perforation, then the stub. This is the signature document.
 */
export function Statement({
  bill,
  tenant,
  unit,
  property,
  payment,
  stub,
  tearLabel,
  draft,
  landStamp,
  compact,
  stackedUnder = 0,
}: StatementProps) {
  const status = billStatus(bill)
  const paid = status === 'Paid'
  const stackStyle: CSSProperties | undefined = stackedUnder > 0 ? { boxShadow: stackShadow(stackedUnder) } : undefined

  if (compact) {
    return (
      <article className="sheet sheet--doc statement" aria-label={`Statement ${bill.billNo}`} style={stackStyle}>
        <Band serial={bill.billNo}>{property.name} · Your statement</Band>
        <Strip flush>
          <Box label="Amount due" amount>
            <Money value={bill.amountDue} display />
          </Box>
          <Box label="Due date" sub={dueNote(bill)}>
            {paid ? formatDateLong(bill.dueDate) : <span className="mark">{formatDateLong(bill.dueDate)}</span>}
          </Box>
          <Box label="Status">
            {paid && payment ? <PaidStamp date={formatDate(payment.datePaid)} land={landStamp} /> : <BillStamp status={status} />}
          </Box>
          <Box label="Billing period" sub={`${unit.label}`}>
            {periodLabel(bill.period)}
          </Box>
        </Strip>
        <Perforation label={tearLabel ?? 'Tear here'} />
        {stub}
      </article>
    )
  }

  return (
    <article className="sheet sheet--doc statement" aria-label={`Statement ${bill.billNo}`} style={stackStyle}>
      <Band serial={draft ? 'Draft' : bill.billNo}>{property.name} · Statement of account</Band>

      <div className="statement__head">
        <div className="statement__who">
          <p className="box__label">Billed to</p>
          <p className="statement__name">{tenant.name}</p>
          <p className="muted">
            {unit.label} · {property.address}
          </p>
        </div>
        {paid && payment ? (
          <PaidStamp date={formatDate(payment.datePaid)} land={landStamp} />
        ) : (
          <BillStamp status={status} />
        )}
      </div>

      <Strip flush>
        <Box label="Billing period" sub={periodRange(bill.period)}>
          {periodLabel(bill.period)}
        </Box>
        <Box label="Issued">{draft ? 'On confirmation' : formatDate(bill.issuedAt)}</Box>
        <Box label="Due date" sub={dueNote(bill)}>
          {paid ? formatDateLong(bill.dueDate) : <span className="mark">{formatDateLong(bill.dueDate)}</span>}
        </Box>
        <Box label="Amount due" amount>
          <Money value={bill.amountDue} display />
        </Box>
      </Strip>

      <Perforation label={tearLabel ?? 'Tear here'} />
      {stub}
    </article>
  )
}

import type { CSSProperties, ReactNode } from 'react'
import { billStatus, dueNote } from '@/domain/billing'
import { formatDate, formatDateLong, periodLabel, periodRange } from '@/domain/dates'
import type { Account, Bill, Payment, Property, Unit } from '@/domain/types'
import { BillChip } from '@/ui/Chip'
import { Money } from '@/ui/Money'
import { Fact, Facts, PaidSeal, PaneHead } from '@/ui/Pane'
import { cx } from '@/ui/cx'

interface StatementProps {
  bill: Pick<Bill, 'billNo' | 'period' | 'amountDue' | 'dueDate' | 'issuedAt' | 'paymentId'>
  tenant: Account
  unit: Unit
  property: Property
  payment?: Payment
  /** The recessed region under the facts: the landlord's confirmation form, or the tenant's how-to-pay note. */
  well: ReactNode
  /** True while composing a bill that has not been issued yet. */
  draft?: boolean
  /** Plays the seal-setting motion (only right after a payment is confirmed). */
  landSeal?: boolean
  /** Dashboard form: amount and due date lead, no billed-to block. */
  compact?: boolean
  /** How many other open bills lie under this one. Each shows as another pane of glass beneath it (up to three). */
  stackedUnder?: number
}

/**
 * A bill rendered as a statement of account: the amount due as the figure that matters, a chip or the
 * green seal for its state, inset facts, then the well that holds what to do next.
 */
export function Statement({
  bill,
  tenant,
  unit,
  property,
  payment,
  well,
  draft,
  landSeal,
  compact,
  stackedUnder = 0,
}: StatementProps) {
  const status = billStatus(bill)
  const paid = status === 'Paid'
  const layers = Math.min(Math.max(stackedUnder, 0), 3)
  const state = paid && payment ? <PaidSeal date={formatDate(payment.datePaid)} land={landSeal} /> : <BillChip status={status} />
  const dueDate = paid ? formatDateLong(bill.dueDate) : <span className="mark">{formatDateLong(bill.dueDate)}</span>

  return (
    <div className="statement-wrap" style={{ '--layers': layers } as CSSProperties}>
      {Array.from({ length: layers }, (_, i) => (
        <span key={i} className="pane statement-layer" style={{ '--k': i + 1 } as CSSProperties} aria-hidden="true" />
      ))}
      <article className={cx('pane statement', compact && 'statement--compact')} aria-label={`Statement ${bill.billNo}`}>
        <PaneHead serial={draft ? 'Draft' : bill.billNo}>
          {property.name} · {compact ? 'Your statement' : 'Statement of account'}
        </PaneHead>

        {compact ? null : (
          <div className="statement__top">
            <div className="statement__who">
              <p className="fact__label">Billed to</p>
              <p className="statement__name">{tenant.name}</p>
              <p className="muted">
                {unit.label} · {property.address}
              </p>
            </div>
          </div>
        )}

        <div className="statement__amount">
          <div>
            <p className="fact__label">Amount due</p>
            <Money value={bill.amountDue} display />
          </div>
          <div className="statement__state">{state}</div>
        </div>

        <Facts>
          {compact ? (
            <>
              <Fact label="Due date" sub={dueNote(bill)}>
                {dueDate}
              </Fact>
              <Fact label="Billing period" sub={unit.label}>
                {periodLabel(bill.period)}
              </Fact>
            </>
          ) : (
            <>
              <Fact label="Billing period" sub={periodRange(bill.period)}>
                {periodLabel(bill.period)}
              </Fact>
              <Fact label="Issued">{draft ? 'On confirmation' : formatDate(bill.issuedAt)}</Fact>
              <Fact label="Due date" sub={dueNote(bill)}>
                {dueDate}
              </Fact>
            </>
          )}
        </Facts>

        {well}
      </article>
    </div>
  )
}

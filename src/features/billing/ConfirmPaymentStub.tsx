import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Receipt } from 'lucide-react'
import { todayISO, formatDate, formatDateTime } from '@/domain/dates'
import { formatPeso, parseAmount } from '@/domain/money'
import { PAYMENT_METHODS } from '@/domain/types'
import type { Bill, Payment, PaymentMethod } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { Leader } from '@/ui/Document'
import { MoneyField, TextField } from '@/ui/Field'
import { RadioSegmented } from '@/ui/RadioSegmented'
import { Serial } from '@/ui/Serial'
import { useToast } from '@/ui/Toast'
import { cx } from '@/ui/cx'
import { prefersReducedMotion, useFocusFirstInvalid } from '@/ui/hooks'

type Phase = 'form' | 'leaving' | 'done'

/** How long the stub takes to leave the statement before the receipt summary takes its place. */
const LEAVE_MS = 260

interface Props {
  bill: Bill
  payment?: Payment
  /** Called as soon as the payment is confirmed so the statement can land its stamp. */
  onConfirmed?: (payment: Payment) => void
}

/**
 * The landlord's stub. While the bill is open it is the confirmation form; confirming
 * is the one act that marks the bill Paid and creates the receipt. The stub then
 * leaves along the perforation and a receipt summary takes its place.
 */
export function ConfirmPaymentStub({ bill, payment, onConfirmed }: Props) {
  const { actions, ix } = useApp()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const doneHeadingRef = useRef<HTMLHeadingElement>(null)
  const [phase, setPhase] = useState<Phase>(payment ? 'done' : 'form')
  const [fresh, setFresh] = useState<Payment | null>(null)
  const [datePaid, setDatePaid] = useState(todayISO())
  const [amount, setAmount] = useState(bill.amountDue.toFixed(2))
  // Nothing is pre-selected: the method goes into a record that can't be edited, so it is chosen on purpose.
  const [method, setMethod] = useState<PaymentMethod | ''>('')
  const [reference, setReference] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useFocusFirstInvalid(errors, formRef)

  useEffect(() => {
    if (phase !== 'leaving') return
    const t = window.setTimeout(() => setPhase('done'), prefersReducedMotion() ? 0 : LEAVE_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  // After the stub is replaced, put keyboard and screen-reader focus on its successor.
  useEffect(() => {
    if (phase === 'done' && fresh) doneHeadingRef.current?.focus()
  }, [phase, fresh])

  const shown = fresh ?? payment
  const parsed = parseAmount(amount)
  const differs = Number.isFinite(parsed) && parsed > 0 && Math.abs(parsed - bill.amountDue) > 0.004

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setErrors({ amount: 'Enter the amount received in pesos, for example 7500.00.' })
      return
    }
    setLoading(true)
    const result = await actions.confirmPayment({ billId: bill.id, datePaid, amount: parsed, method: method as PaymentMethod, reference })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    setFresh(result.data)
    setPhase('leaving')
    onConfirmed?.(result.data)
    toast.push({
      title: `Payment confirmed. Receipt ${result.data.receiptNo} created.`,
      body: 'The bill is now Paid. Both you and the tenant can open the receipt.',
    })
  }

  if (phase === 'done' && shown) {
    const confirmer = ix.account(shown.confirmedBy)?.name ?? 'Landlord'
    return (
      <section className={cx('stub', fresh && 'stub--torn')} aria-label="Payment confirmed">
        <h2 className="stub__title" ref={doneHeadingRef} tabIndex={-1}>
          Payment confirmed
        </h2>
        <div className="leaders">
          <Leader label="Receipt number">
            <Serial>{shown.receiptNo}</Serial>
          </Leader>
          <Leader label="Date paid">{formatDate(shown.datePaid)}</Leader>
          <Leader label="Amount received">{formatPeso(shown.amount)}</Leader>
          <Leader label="Method">{shown.method}</Leader>
          {shown.reference ? (
            <Leader label="Reference">
              <span className="mono">{shown.reference}</span>
            </Leader>
          ) : null}
          <Leader label="Confirmed by">
            {confirmer}
            <span className="leader__sub">{formatDateTime(shown.confirmedAt)}</span>
          </Leader>
        </div>
        <p className="muted">A confirmed payment is a permanent record and can’t be edited.</p>
        <div>
          <ButtonLink to={`/landlord/receipts/${shown.id}`} variant="primary" icon={<Receipt size={16} aria-hidden="true" />}>
            Open receipt
          </ButtonLink>
        </div>
      </section>
    )
  }

  return (
    <form
      ref={formRef}
      className={cx('stub', phase === 'leaving' && 'stub--leaving')}
      onSubmit={onSubmit}
      noValidate
      aria-label="Confirm payment"
    >
      <div>
        <h2 className="stub__title">Confirm payment</h2>
        <p className="stub__ref">
          <Serial>{bill.billNo}</Serial> · {formatPeso(bill.amountDue)} due {formatDate(bill.dueDate)}
        </p>
        <p className="muted">
          Rent is paid outside RentLink. Record what you received. Confirming marks this bill Paid and creates the
          receipt.
        </p>
      </div>

      {formError ? <Banner tone="error">{formError}</Banner> : null}

      <div className="form-grid">
        <TextField
          label="Date paid"
          type="date"
          max={todayISO()}
          value={datePaid}
          onChange={(e) => setDatePaid(e.target.value)}
          error={errors.datePaid}
        />
        <MoneyField
          label="Amount received"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={errors.amount}
        />
        <RadioSegmented<PaymentMethod>
          className="span-2"
          legend="Payment method"
          name="payment-method"
          value={method}
          onChange={setMethod}
          options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
          error={errors.method}
        />
        <TextField
          className="span-2"
          label={method === 'Cash' ? 'Note' : 'Reference number'}
          optional={method === 'Cash'}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder={method === 'Cash' ? 'For example, paid at the office' : 'From the tenant’s payment slip'}
          error={errors.reference}
          autoComplete="off"
        />
      </div>

      {differs ? (
        <Banner tone="warn">
          This is different from the {formatPeso(bill.amountDue)} on the bill. The bill will still be marked Paid, so
          mention the difference in the note.
        </Banner>
      ) : null}

      <div className="form-actions">
        <Button type="submit" variant="primary" loading={loading}>
          Confirm payment
        </Button>
        <span className="muted form-actions__note">Confirmed payments can’t be edited.</span>
      </div>
    </form>
  )
}

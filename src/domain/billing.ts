/**
 * Billing module: rent bills, manual payment confirmation, receipts (FR-03 to FR-05, BR-04 to BR-07).
 * No payment gateway exists. Money moves outside RentLink; the landlord's confirmation is the record.
 */
import { ownsProperty } from './access'
import { daysBetween, isValidISODate, nowISO, todayISO } from './dates'
import { allocateId, fail, hasErrors, ok, pad4 } from './common'
import type {
  Account,
  Bill,
  BillStatus,
  CommandResult,
  DB,
  ISODate,
  Payment,
  PaymentMethod,
} from './types'
import { PAYMENT_METHODS } from './types'

/** Unpaid, Paid or Overdue, computed from the due date and today's date (SR-04, BR-07). */
export function billStatus(bill: Pick<Bill, 'paymentId' | 'dueDate'>, today: ISODate = todayISO()): BillStatus {
  if (bill.paymentId) return 'Paid'
  return bill.dueDate < today ? 'Overdue' : 'Unpaid'
}

/** "Due today", "Due in 3 days", "4 days overdue". */
export function dueNote(bill: Pick<Bill, 'paymentId' | 'dueDate'>, today: ISODate = todayISO()): string {
  if (bill.paymentId) return 'Paid'
  const n = daysBetween(today, bill.dueDate)
  if (n === 0) return 'Due today'
  if (n === 1) return 'Due tomorrow'
  if (n > 1) return `Due in ${n} days`
  return n === -1 ? '1 day overdue' : `${-n} days overdue`
}

const PERIOD = /^\d{4}-(0[1-9]|1[0-2])$/
const MAX_AMOUNT = 1_000_000

export interface BillInput {
  agreementId: string
  period: string
  amountDue: number
  dueDate: ISODate
}

export function generateBill(db: DB, actor: Account, input: BillInput): CommandResult<Bill> {
  if (actor.role !== 'landlord') return fail('Only landlords can generate bills.')
  const agreement = db.agreements.find((a) => a.id === input.agreementId)
  const unit = agreement && db.units.find((u) => u.id === agreement.unitId)
  if (!agreement || !unit || !ownsProperty(db, actor, unit.propertyId))
    return fail('You can only bill tenants in your own properties.', { agreementId: 'Choose a tenant.' })

  const errors: Record<string, string> = {}
  if (!agreement.active) errors.agreementId = 'This tenant’s rental is deactivated.'
  if (!PERIOD.test(input.period)) errors.period = 'Choose the billing month.'
  else if (db.bills.some((b) => b.agreementId === agreement.id && b.period === input.period))
    errors.period = 'This tenant already has a bill for that month.'
  if (!Number.isFinite(input.amountDue) || input.amountDue <= 0 || input.amountDue > MAX_AMOUNT)
    errors.amountDue = 'Enter the amount due in pesos.'
  if (!isValidISODate(input.dueDate)) errors.dueDate = 'Enter the due date.'
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const { id, counters } = allocateId(db, 'bill')
  const serial = counters.bill + 1
  const bill: Bill = {
    id,
    billNo: `BL-${new Date().getFullYear()}-${pad4(serial)}`,
    agreementId: agreement.id,
    tenantId: agreement.tenantId,
    unitId: unit.id,
    propertyId: unit.propertyId,
    period: input.period,
    amountDue: input.amountDue,
    dueDate: input.dueDate,
    issuedAt: nowISO(),
    paymentId: null,
  }
  return ok({ ...db, bills: [...db.bills, bill], counters: { ...counters, bill: serial } }, bill)
}

export interface PaymentInput {
  billId: string
  datePaid: ISODate
  amount: number
  method: PaymentMethod
  reference: string
}

/**
 * Landlord confirms a payment against a bill. This is the one event that marks
 * the bill Paid and creates the receipt (BR-05, BR-06). Confirmed records are
 * never edited afterwards.
 */
export function confirmPayment(db: DB, actor: Account, input: PaymentInput): CommandResult<Payment> {
  if (actor.role !== 'landlord') return fail('Only landlords can confirm payments.')
  const bill = db.bills.find((b) => b.id === input.billId)
  if (!bill || !ownsProperty(db, actor, bill.propertyId)) return fail('You can only confirm payments for your own bills.')
  if (bill.paymentId) return fail('This bill is already paid. A confirmed payment can’t be changed.')

  const errors: Record<string, string> = {}
  if (!isValidISODate(input.datePaid)) errors.datePaid = 'Enter the date the payment was received.'
  else if (input.datePaid > todayISO()) errors.datePaid = 'The date paid can’t be in the future.'
  if (!Number.isFinite(input.amount) || input.amount <= 0 || input.amount > MAX_AMOUNT)
    errors.amount = 'Enter the amount received in pesos.'
  if (!PAYMENT_METHODS.includes(input.method)) errors.method = 'Choose how the tenant paid.'
  if (input.method !== 'Cash' && input.reference.trim().length < 3)
    errors.reference = 'Enter the reference number or a short note for this payment.'
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const { id, counters } = allocateId(db, 'pay')
  const serial = counters.receipt + 1
  const payment: Payment = {
    id,
    receiptNo: `RC-${new Date().getFullYear()}-${pad4(serial)}`,
    billId: bill.id,
    tenantId: bill.tenantId,
    propertyId: bill.propertyId,
    datePaid: input.datePaid,
    amount: input.amount,
    method: input.method,
    reference: input.reference.trim(),
    confirmedBy: actor.id,
    confirmedAt: nowISO(),
  }
  return ok(
    {
      ...db,
      payments: [...db.payments, payment],
      bills: db.bills.map((b) => (b.id === bill.id ? { ...b, paymentId: payment.id } : b)),
      counters: { ...counters, receipt: serial },
    },
    payment,
  )
}

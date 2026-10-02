import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { canUpdateRequest, canViewBill, canViewRequest, tenantsOfProperty } from './access'
import * as accounts from './accounts'
import * as announcements from './announcements'
import { billStatus, confirmPayment, generateBill } from './billing'
import { addDays } from './dates'
import * as maintenance from './maintenance'
import { buildSeed } from './seed'
import * as rentals from './rentals'
import { pesosInWords } from './money'
import type { Account, DB } from './types'

/** Friday, October 2, 2026, noon. Everything below is computed against this "today". */
const NOW = new Date(2026, 9, 2, 12, 0, 0)
const TODAY = '2026-10-02'

let db: DB
const who = (id: string): Account => db.accounts.find((a) => a.id === id)!

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  db = buildSeed(TODAY)
})
afterEach(() => vi.useRealTimers())

describe('bill status (SR-04, BR-07, AC-07)', () => {
  it('is Unpaid before the due date and on the due date itself', () => {
    expect(billStatus({ paymentId: null, dueDate: '2026-10-03' }, TODAY)).toBe('Unpaid')
    expect(billStatus({ paymentId: null, dueDate: TODAY }, TODAY)).toBe('Unpaid')
  })
  it('is Overdue the day after the due date when nothing is confirmed', () => {
    expect(billStatus({ paymentId: null, dueDate: '2026-10-01' }, TODAY)).toBe('Overdue')
  })
  it('is Paid once a payment is confirmed, even past the due date', () => {
    expect(billStatus({ paymentId: 'pay-1', dueDate: '2026-09-01' }, TODAY)).toBe('Paid')
  })
})

describe('seed data', () => {
  it('shows all three bill statuses', () => {
    const statuses = new Set(db.bills.map((b) => billStatus(b, TODAY)))
    expect(statuses).toEqual(new Set(['Paid', 'Unpaid', 'Overdue']))
  })
  it('keeps one active rental per tenant and per unit', () => {
    const active = db.agreements.filter((a) => a.active)
    expect(new Set(active.map((a) => a.tenantId)).size).toBe(active.length)
    expect(new Set(active.map((a) => a.unitId)).size).toBe(active.length)
  })
  it('links every paid bill to exactly one payment and gives receipts unique numbers', () => {
    for (const bill of db.bills.filter((b) => b.paymentId)) {
      expect(db.payments.filter((p) => p.billId === bill.id)).toHaveLength(1)
    }
    expect(new Set(db.payments.map((p) => p.receiptNo)).size).toBe(db.payments.length)
  })
  it('never dates a payment in the future', () => {
    expect(db.payments.every((p) => p.datePaid <= TODAY)).toBe(true)
  })
  it('stays believable on every day of the year, including month ends', () => {
    for (let n = 0; n < 366; n++) {
      const day = addDays('2026-01-01', n)
      vi.setSystemTime(new Date(`${day}T12:00:00`))
      const seeded = buildSeed(day)
      const statuses = new Set(seeded.bills.map((b) => billStatus(b, day)))
      expect(statuses, day).toEqual(new Set(['Paid', 'Unpaid', 'Overdue']))
      expect(seeded.payments.every((p) => p.datePaid <= day), day).toBe(true)
      expect(seeded.agreements.every((a) => a.dueDay >= 1 && a.dueDay <= 28), day).toBe(true)
      // The demo tenant always has an upcoming, unpaid bill to look at.
      const juan = seeded.bills.filter((b) => b.tenantId === 'acc-juan' && !b.paymentId)
      expect(juan.map((b) => billStatus(b, day)), day).toEqual(['Unpaid'])
    }
  })
})

describe('sign-in and registration (FR-01, BR-01, BR-02)', () => {
  it('gives the same answer for a wrong email and a wrong password', () => {
    const wrongEmail = accounts.authenticate(db, 'nobody@rentlink.test', 'demo1234')
    const wrongPassword = accounts.authenticate(db, 'tenant@rentlink.test', 'not-it')
    expect(wrongEmail).toEqual({ ok: false, reason: 'invalid' })
    expect(wrongPassword).toEqual({ ok: false, reason: 'invalid' })
  })
  it('denies a deactivated account, but only reveals that once the password is right', () => {
    expect(accounts.authenticate(db, 'nestor.cruz@rentlink.test', 'demo1234')).toEqual({ ok: false, reason: 'deactivated' })
    expect(accounts.authenticate(db, 'nestor.cruz@rentlink.test', 'wrong')).toEqual({ ok: false, reason: 'invalid' })
  })
  it('signs in an active account regardless of email case', () => {
    const result = accounts.authenticate(db, '  Landlord@RentLink.test ', 'demo1234')
    expect(result.ok && result.account.role).toBe('landlord')
  })
  it('lets the public register as landlord or tenant only', () => {
    const input = { name: 'New Person', email: 'new@rentlink.test', password: 'longenough', contactNumber: '0917 123 4567' }
    expect(accounts.registerAccount(db, { ...input, role: 'tenant' }).ok).toBe(true)
    const admin = accounts.registerAccount(db, { ...input, role: 'admin' })
    expect(admin.ok).toBe(false)
    const staff = accounts.registerAccount(db, { ...input, role: 'staff' })
    expect(staff.ok).toBe(false)
  })
  it('rejects a duplicate email', () => {
    const dup = accounts.registerAccount(db, {
      name: 'Copy Cat',
      email: 'TENANT@rentlink.test',
      password: 'longenough',
      contactNumber: '0917 123 4567',
      role: 'tenant',
    })
    expect(dup.ok).toBe(false)
    if (!dup.ok) expect(dup.errors?.email).toBeTruthy()
  })
})

describe('rent bills (FR-03, BR-04, AC-03)', () => {
  const landlord = () => who('acc-landlord')
  const input = { agreementId: 'agr-trisha', period: '2027-01', amountDue: 6500, dueDate: '2027-01-05' }

  it('creates an Unpaid bill on the right tenant’s account', () => {
    const res = generateBill(db, landlord(), input)
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.data.tenantId).toBe('acc-trisha')
    expect(billStatus(res.data, TODAY)).toBe('Unpaid')
    expect(canViewBill(res.db, who('acc-trisha'), res.data)).toBe(true)
    expect(canViewBill(res.db, who('acc-juan'), res.data)).toBe(false)
  })
  it('refuses a second bill for the same tenant and month', () => {
    const first = generateBill(db, landlord(), input)
    if (!first.ok) throw new Error('setup failed')
    const again = generateBill(first.db, landlord(), input)
    expect(again.ok).toBe(false)
  })
  it('requires a positive amount and a valid due date', () => {
    const res = generateBill(db, landlord(), { ...input, amountDue: 0, dueDate: '' })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(Object.keys(res.errors ?? {})).toEqual(expect.arrayContaining(['amountDue', 'dueDate']))
  })
  it('keeps a landlord away from another landlord’s tenants (BR-03)', () => {
    expect(generateBill(db, who('acc-landlord-2'), input).ok).toBe(false)
  })
})

describe('payment confirmation and receipts (FR-04, FR-05, BR-05, BR-06, AC-04)', () => {
  const landlord = () => who('acc-landlord')
  const unpaidBill = () => db.bills.find((b) => b.tenantId === 'acc-juan' && !b.paymentId)!
  const pay = { datePaid: TODAY, amount: 7500, method: 'GCash' as const, reference: 'GCash ref 1234 567 890' }

  it('marks the bill Paid and mints a receipt both sides can open', () => {
    const bill = unpaidBill()
    const before = db.payments.length
    const res = confirmPayment(db, landlord(), { billId: bill.id, ...pay })
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.db.payments).toHaveLength(before + 1)
    const updated = res.db.bills.find((b) => b.id === bill.id)!
    expect(billStatus(updated, TODAY)).toBe('Paid')
    expect(res.data.receiptNo).toMatch(/^RC-2026-\d{4}$/)
    expect(res.data.confirmedBy).toBe('acc-landlord')
  })
  it('turns an Overdue bill into Paid (AC-07)', () => {
    const overdue = db.bills.find((b) => billStatus(b, TODAY) === 'Overdue')!
    const res = confirmPayment(db, landlord(), { billId: overdue.id, ...pay, amount: overdue.amountDue })
    expect(res.ok).toBe(true)
    if (res.ok) expect(billStatus(res.db.bills.find((b) => b.id === overdue.id)!, TODAY)).toBe('Paid')
  })
  it('does not let a confirmed payment be confirmed again', () => {
    const bill = unpaidBill()
    const first = confirmPayment(db, landlord(), { billId: bill.id, ...pay })
    if (!first.ok) throw new Error('setup failed')
    expect(confirmPayment(first.db, landlord(), { billId: bill.id, ...pay }).ok).toBe(false)
  })
  it('rejects future dates, empty amounts, and non-cash payments without a reference', () => {
    const bill = unpaidBill()
    const future = confirmPayment(db, landlord(), { billId: bill.id, ...pay, datePaid: '2026-10-03' })
    expect(future.ok).toBe(false)
    const zero = confirmPayment(db, landlord(), { billId: bill.id, ...pay, amount: 0 })
    expect(zero.ok).toBe(false)
    const noRef = confirmPayment(db, landlord(), { billId: bill.id, ...pay, reference: '' })
    expect(noRef.ok).toBe(false)
    const cash = confirmPayment(db, landlord(), { billId: bill.id, ...pay, method: 'Cash', reference: '' })
    expect(cash.ok).toBe(true)
  })
  it('lets only the owning landlord confirm', () => {
    const bill = unpaidBill()
    expect(confirmPayment(db, who('acc-landlord-2'), { billId: bill.id, ...pay }).ok).toBe(false)
    expect(confirmPayment(db, who('acc-juan'), { billId: bill.id, ...pay }).ok).toBe(false)
  })
})

describe('maintenance (FR-06, FR-07, FR-12, FR-13, BR-08 to BR-10, AC-05)', () => {
  const submit = (d: DB) =>
    maintenance.submitRequest(d, who('acc-juan'), {
      title: 'Cracked window pane',
      description: 'The pane in the living room cracked overnight.',
      dateReported: TODAY,
    })

  it('starts a tenant’s request as Pending with a reference number and a timeline', () => {
    const res = submit(db)
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.data.status).toBe('Pending')
    expect(res.data.refNo).toMatch(/^MR-2026-\d{4}$/)
    expect(res.data.events[0]).toMatchObject({ kind: 'submitted', byId: 'acc-juan' })
    expect(res.data.propertyId).toBe('prop-sampaguita')
  })
  it('does not let an unlinked tenant submit', () => {
    const res = maintenance.submitRequest(db, who('acc-liza'), {
      title: 'Broken light',
      description: 'The hallway light is broken.',
      dateReported: TODAY,
    })
    expect(res.ok).toBe(false)
  })
  it('assigns only to an active staff account within the landlord’s own property', () => {
    const req = db.requests.find((r) => r.id === 'req-r-hotwater')!
    expect(maintenance.assignRequest(db, who('acc-landlord'), { requestId: req.id, staffId: 'acc-staff-nestor' }).ok).toBe(false)
    expect(maintenance.assignRequest(db, who('acc-landlord-2'), { requestId: req.id, staffId: 'acc-staff-eddie' }).ok).toBe(false)
    expect(maintenance.assignRequest(db, who('acc-landlord'), { requestId: req.id, staffId: 'acc-staff-eddie' }).ok).toBe(true)
  })
  it('cuts off the previous staff member when a request is reassigned (BR-08)', () => {
    const req = db.requests.find((r) => r.id === 'req-r-faucet')!
    expect(canViewRequest(db, who('acc-staff-eddie'), req)).toBe(true)
    const res = maintenance.assignRequest(db, who('acc-landlord'), { requestId: req.id, staffId: 'acc-staff-jun' })
    if (!res.ok) throw new Error(res.message)
    expect(res.data.events.at(-1)?.kind).toBe('reassigned')
    expect(canViewRequest(res.db, who('acc-staff-eddie'), res.data)).toBe(false)
    expect(canViewRequest(res.db, who('acc-staff-jun'), res.data)).toBe(true)
    const late = maintenance.updateRequestStatus(res.db, who('acc-staff-eddie'), { requestId: req.id, status: 'Resolved', note: 'done' })
    expect(late.ok).toBe(false)
  })
  it('lets the landlord or the assigned staff update status, nobody else (BR-09)', () => {
    const req = db.requests.find((r) => r.id === 'req-r-faucet')!
    expect(canUpdateRequest(db, who('acc-staff-jun'), req)).toBe(false)
    expect(canUpdateRequest(db, who('acc-juan'), req)).toBe(false)
    const byStaff = maintenance.updateRequestStatus(db, who('acc-staff-eddie'), { requestId: req.id, status: 'Resolved', note: 'Replaced the washer.' })
    expect(byStaff.ok).toBe(true)
    const byLandlord = maintenance.updateRequestStatus(db, who('acc-landlord'), { requestId: req.id, status: 'Pending', note: '' })
    expect(byLandlord.ok).toBe(true)
    const byOther = maintenance.updateRequestStatus(db, who('acc-staff-jun'), { requestId: req.id, status: 'Resolved', note: 'nope' })
    expect(byOther.ok).toBe(false)
  })
  it('asks staff for a resolution note and records who updated and when (BR-10)', () => {
    const req = db.requests.find((r) => r.id === 'req-r-faucet')!
    const bare = maintenance.updateRequestStatus(db, who('acc-staff-eddie'), { requestId: req.id, status: 'Resolved', note: '' })
    expect(bare.ok).toBe(false)
    const done = maintenance.updateRequestStatus(db, who('acc-staff-eddie'), { requestId: req.id, status: 'Resolved', note: 'Replaced the washer.' })
    if (!done.ok) throw new Error(done.message)
    expect(done.data.events.at(-1)).toMatchObject({ kind: 'status', status: 'Resolved', byId: 'acc-staff-eddie' })
    expect(done.data.events.at(-1)?.at).toBeTruthy()
    expect(canViewRequest(done.db, who('acc-juan'), done.data)).toBe(true)
  })
  it('keeps one tenant’s requests away from another tenant', () => {
    const req = db.requests.find((r) => r.id === 'req-r-faucet')!
    expect(canViewRequest(db, who('acc-angela'), req)).toBe(false)
  })
})

describe('announcements (FR-09, BR-11)', () => {
  it('lets a landlord post to their own property only', () => {
    const own = announcements.postAnnouncement(db, who('acc-landlord'), { propertyId: 'prop-kabalikat', title: 'Hello', body: 'A short notice.' })
    expect(own.ok).toBe(true)
    const foreign = announcements.postAnnouncement(db, who('acc-landlord-2'), { propertyId: 'prop-kabalikat', title: 'Hello', body: 'A short notice.' })
    expect(foreign.ok).toBe(false)
    const tenant = announcements.postAnnouncement(db, who('acc-juan'), { propertyId: 'prop-sampaguita', title: 'Hello', body: 'A short notice.' })
    expect(tenant.ok).toBe(false)
  })
  it('reaches exactly the tenants linked to that property', () => {
    const names = tenantsOfProperty(db, 'prop-kabalikat').map((a) => a.id).sort()
    expect(names).toEqual(['acc-bianca', 'acc-carlo', 'acc-jasmine', 'acc-kristine'])
  })
})

describe('rentals (FR-02, SR-02)', () => {
  const agreement = {
    unitId: 'unit-2c',
    startDate: '2026-10-01',
    endDate: '2027-09-30',
    monthlyRent: 8000,
    dueDay: 5,
    securityDeposit: 16000,
  }
  it('registers a tenant and rents a vacant unit in one step', () => {
    const res = rentals.addTenant(
      db,
      who('acc-landlord'),
      { mode: 'new', name: 'Gabriel Soriano', email: 'gabriel@rentlink.test', contactNumber: '0917 222 3333', password: 'tempPass123' },
      agreement,
    )
    expect(res.ok).toBe(true)
  })
  it('links an already registered tenant account to a unit', () => {
    const res = rentals.addTenant(db, who('acc-landlord'), { mode: 'existing', accountId: 'acc-liza' }, agreement)
    expect(res.ok).toBe(true)
  })
  it('refuses an occupied unit and a tenant who already rents (one unit per tenant)', () => {
    expect(rentals.addTenant(db, who('acc-landlord'), { mode: 'existing', accountId: 'acc-liza' }, { ...agreement, unitId: 'unit-2b' }).ok).toBe(false)
    expect(rentals.addTenant(db, who('acc-landlord'), { mode: 'existing', accountId: 'acc-juan' }, agreement).ok).toBe(false)
  })
  it('frees the unit when a tenant is deactivated but keeps their bills', () => {
    const billsBefore = db.bills.filter((b) => b.tenantId === 'acc-trisha').length
    const res = rentals.setAgreementActive(db, who('acc-landlord'), 'agr-trisha', false)
    if (!res.ok) throw new Error(res.message)
    expect(res.db.bills.filter((b) => b.tenantId === 'acc-trisha')).toHaveLength(billsBefore)
    const reuse = rentals.addTenant(res.db, who('acc-landlord'), { mode: 'existing', accountId: 'acc-liza' }, { ...agreement, unitId: 'unit-1b' })
    expect(reuse.ok).toBe(true)
  })
  it('will not deactivate a unit that has a tenant', () => {
    expect(rentals.setUnitActive(db, who('acc-landlord'), 'unit-2b', false).ok).toBe(false)
    expect(rentals.setUnitActive(db, who('acc-landlord'), 'unit-2c', false).ok).toBe(true)
  })
})

describe('account administration (FR-11)', () => {
  it('lets only an admin create accounts, with any role', () => {
    const input = { name: 'Pedro Staff', email: 'pedro@rentlink.test', password: 'longenough', contactNumber: '0917 123 4567', role: 'staff' as const }
    expect(accounts.createAccount(db, who('acc-admin'), input).ok).toBe(true)
    expect(accounts.createAccount(db, who('acc-landlord'), input).ok).toBe(false)
  })
  it('protects the last active admin and the admin’s own account', () => {
    expect(accounts.setAccountActive(db, who('acc-admin'), 'acc-admin', false).ok).toBe(false)
    expect(accounts.updateAccount(db, who('acc-admin'), 'acc-admin', { name: 'Ricardo Villanueva', contactNumber: '0917 555 0101', role: 'tenant' }).ok).toBe(false)
  })
  it('blocks a role change when the account has linked records', () => {
    const res = accounts.updateAccount(db, who('acc-admin'), 'acc-juan', { name: 'Juan dela Cruz', contactNumber: '0917 555 0121', role: 'staff' })
    expect(res.ok).toBe(false)
    const free = accounts.updateAccount(db, who('acc-admin'), 'acc-liza', { name: 'Liza Navarro', contactNumber: '0917 555 0131', role: 'staff' })
    expect(free.ok).toBe(true)
  })
  it('lets an admin deactivate and reactivate an account', () => {
    const off = accounts.setAccountActive(db, who('acc-admin'), 'acc-trisha', false)
    if (!off.ok) throw new Error(off.message)
    expect(accounts.authenticate(off.db, 'trisha.manalo@rentlink.test', 'demo1234')).toEqual({ ok: false, reason: 'deactivated' })
    const on = accounts.setAccountActive(off.db, who('acc-admin'), 'acc-trisha', true)
    if (!on.ok) throw new Error(on.message)
    expect(accounts.authenticate(on.db, 'trisha.manalo@rentlink.test', 'demo1234').ok).toBe(true)
  })
})

describe('amounts in words (printed on receipts)', () => {
  it('writes pesos the way a paper receipt does', () => {
    expect(pesosInWords(6500)).toBe('Six thousand five hundred pesos only')
    expect(pesosInWords(7500.5)).toBe('Seven thousand five hundred pesos and 50/100')
    expect(pesosInWords(21)).toBe('Twenty-one pesos only')
    expect(pesosInWords(1)).toBe('One peso only')
    expect(pesosInWords(1_250_000)).toBe('One million two hundred fifty thousand pesos only')
  })
})

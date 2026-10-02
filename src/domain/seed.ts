/**
 * Synthetic demo data. Every person, property, bill and payment here is made up.
 *
 * Dates are generated relative to today so the dashboard always shows a believable
 * mix of Paid, Unpaid and Overdue bills, whatever day the prototype is opened.
 * All demo accounts share one password (DEMO_PASSWORD) because there is no backend.
 */
import { addDays, addMonths, at, monthKey, parseISODate, toISODate, todayISO } from './dates'
import { pad4 } from './common'
import type {
  Account,
  Announcement,
  Bill,
  DB,
  ISODate,
  ISODateTime,
  MaintenanceRequest,
  Payment,
  PaymentMethod,
  Property,
  RentalAgreement,
  RequestEvent,
  RequestStatus,
  Role,
  Unit,
} from './types'

export const DEMO_PASSWORD = 'demo1234'

export interface DemoLogin {
  role: Role
  label: string
  name: string
  email: string
}

/** The four one-click demo sign-ins shown on the login screen. */
export const DEMO_LOGINS: DemoLogin[] = [
  { role: 'landlord', label: 'Landlord / Property Manager', name: 'Maria Santos', email: 'landlord@rentlink.test' },
  { role: 'tenant', label: 'Tenant', name: 'Juan dela Cruz', email: 'tenant@rentlink.test' },
  { role: 'staff', label: 'Maintenance Staff', name: 'Eddie Pascual', email: 'staff@rentlink.test' },
  { role: 'admin', label: 'System Admin', name: 'Ricardo Villanueva', email: 'admin@rentlink.test' },
]

interface TenantSeed {
  account: string
  unit: string
  /** Days from today to the latest bill's due date (negative = already past due) */
  offset: number
  latestPaid: boolean
  /** Also leave last month's bill unpaid */
  priorUnpaid?: boolean
  method: PaymentMethod
}

export function buildSeed(today: ISODate = todayISO()): DB {
  const D = (n: number) => addDays(today, n)
  const now = new Date()
  /** Timestamps in the seed never sit in the future. */
  const stamp = (date: ISODate, hour: number, minute = 0): ISODateTime => {
    const t = at(date, hour, minute)
    return new Date(t) > now ? new Date(now.getTime() - 5 * 60_000).toISOString() : t
  }

  const account = (
    id: string,
    name: string,
    email: string,
    contactNumber: string,
    role: Role,
    opts: { active?: boolean; daysAgo?: number } = {},
  ): Account => ({
    id,
    name,
    email,
    password: DEMO_PASSWORD,
    contactNumber,
    role,
    active: opts.active ?? true,
    createdAt: stamp(D(-(opts.daysAgo ?? 120)), 9),
  })

  const accounts: Account[] = [
    account('acc-admin', 'Ricardo Villanueva', 'admin@rentlink.test', '0917 555 0101', 'admin', { daysAgo: 200 }),
    account('acc-landlord', 'Maria Santos', 'landlord@rentlink.test', '0917 555 0102', 'landlord', { daysAgo: 190 }),
    account('acc-landlord-2', 'Roberto Lim', 'roberto.lim@rentlink.test', '0917 555 0103', 'landlord', { daysAgo: 150 }),
    account('acc-staff-eddie', 'Eddie Pascual', 'staff@rentlink.test', '0917 555 0111', 'staff', { daysAgo: 180 }),
    account('acc-staff-jun', 'Jun Alvarez', 'jun.alvarez@rentlink.test', '0917 555 0112', 'staff', { daysAgo: 170 }),
    account('acc-staff-nestor', 'Nestor Cruz', 'nestor.cruz@rentlink.test', '0917 555 0113', 'staff', { daysAgo: 160, active: false }),
    account('acc-juan', 'Juan dela Cruz', 'tenant@rentlink.test', '0917 555 0121', 'tenant', { daysAgo: 170 }),
    account('acc-angela', 'Angela Reyes', 'angela.reyes@rentlink.test', '0917 555 0122', 'tenant', { daysAgo: 165 }),
    account('acc-paolo', 'Paolo Mendoza', 'paolo.mendoza@rentlink.test', '0917 555 0123', 'tenant', { daysAgo: 160 }),
    account('acc-mark', 'Mark Anthony Flores', 'mark.flores@rentlink.test', '0917 555 0124', 'tenant', { daysAgo: 150 }),
    account('acc-rafael', 'Rafael Domingo', 'rafael.domingo@rentlink.test', '0917 555 0125', 'tenant', { daysAgo: 150 }),
    account('acc-trisha', 'Trisha Manalo', 'trisha.manalo@rentlink.test', '0917 555 0126', 'tenant', { daysAgo: 140 }),
    account('acc-kristine', 'Kristine Bautista', 'kristine.bautista@rentlink.test', '0917 555 0127', 'tenant', { daysAgo: 140 }),
    account('acc-carlo', 'Carlo Ramos', 'carlo.ramos@rentlink.test', '0917 555 0128', 'tenant', { daysAgo: 135 }),
    account('acc-bianca', 'Bianca Tan', 'bianca.tan@rentlink.test', '0917 555 0129', 'tenant', { daysAgo: 130 }),
    account('acc-jasmine', 'Jasmine Aquino', 'jasmine.aquino@rentlink.test', '0917 555 0130', 'tenant', { daysAgo: 125 }),
    account('acc-liza', 'Liza Navarro', 'liza.navarro@rentlink.test', '0917 555 0131', 'tenant', { daysAgo: 3 }),
    account('acc-samantha', 'Samantha Go', 'samantha.go@rentlink.test', '0917 555 0141', 'tenant', { daysAgo: 100 }),
    account('acc-dennis', 'Dennis Uy', 'dennis.uy@rentlink.test', '0917 555 0142', 'tenant', { daysAgo: 95 }),
  ]

  const properties: Property[] = [
    { id: 'prop-sampaguita', landlordId: 'acc-landlord', name: 'Sampaguita Apartments', address: '27 Mabini Street, Brgy. Poblacion, Quezon City', type: 'Apartment' },
    { id: 'prop-kabalikat', landlordId: 'acc-landlord', name: 'Kabalikat Dormitory', address: '112 Katipunan Road, Brgy. Loyola Heights, Quezon City', type: 'Dormitory' },
    { id: 'prop-lim', landlordId: 'acc-landlord-2', name: 'Lim Boarding House', address: '8 Rosal Lane, Brgy. San Antonio, Pasig City', type: 'Boarding house' },
  ]

  const unit = (id: string, propertyId: string, label: string, description: string, monthlyRent: number): Unit => ({
    id,
    propertyId,
    label,
    description,
    monthlyRent,
    active: true,
  })

  const units: Unit[] = [
    unit('unit-1a', 'prop-sampaguita', 'Unit 1A', '1 bedroom · 22 sqm · own bathroom', 6500),
    unit('unit-1b', 'prop-sampaguita', 'Unit 1B', '1 bedroom · 22 sqm · own bathroom', 6500),
    unit('unit-1c', 'prop-sampaguita', 'Unit 1C', '1 bedroom · 24 sqm · small patio', 7000),
    unit('unit-2a', 'prop-sampaguita', 'Unit 2A', '2 bedrooms · 30 sqm', 7500),
    unit('unit-2b', 'prop-sampaguita', 'Unit 2B', '2 bedrooms · 30 sqm', 7500),
    unit('unit-2c', 'prop-sampaguita', 'Unit 2C', '2 bedrooms · 34 sqm · street view', 8000),
    unit('unit-3a', 'prop-sampaguita', 'Unit 3A', '2 bedrooms · 36 sqm · balcony', 8500),
    unit('unit-3b', 'prop-sampaguita', 'Unit 3B', '2 bedrooms · 38 sqm · balcony', 9000),
    unit('unit-101', 'prop-kabalikat', 'Room 101', '4 beds · shared bathroom', 4800),
    unit('unit-102', 'prop-kabalikat', 'Room 102', '4 beds · shared bathroom', 4800),
    unit('unit-201', 'prop-kabalikat', 'Room 201', '3 beds · own bathroom', 5200),
    unit('unit-202', 'prop-kabalikat', 'Room 202', '3 beds · own bathroom', 5200),
    unit('unit-203', 'prop-kabalikat', 'Room 203', '3 beds · own bathroom', 5200),
    unit('unit-204', 'prop-kabalikat', 'Room 204', '2 beds · aircon · own bathroom', 5500),
    unit('unit-r1', 'prop-lim', 'Room 1', 'Single room · shared bathroom', 3800),
    unit('unit-r2', 'prop-lim', 'Room 2', 'Single room · shared bathroom', 3800),
    unit('unit-r3', 'prop-lim', 'Room 3', 'Double room · own bathroom', 4200),
  ]
  const unitById = new Map(units.map((u) => [u.id, u]))

  const tenantSeeds: TenantSeed[] = [
    { account: 'acc-juan', unit: 'unit-2b', offset: 3, latestPaid: false, method: 'GCash' },
    { account: 'acc-angela', unit: 'unit-3a', offset: 8, latestPaid: false, method: 'Bank transfer' },
    { account: 'acc-paolo', unit: 'unit-1c', offset: -4, latestPaid: false, method: 'Cash' },
    { account: 'acc-mark', unit: 'unit-2a', offset: -1, latestPaid: false, method: 'GCash' },
    { account: 'acc-rafael', unit: 'unit-1a', offset: 14, latestPaid: true, method: 'Maya' },
    { account: 'acc-trisha', unit: 'unit-1b', offset: 5, latestPaid: false, method: 'Cash' },
    { account: 'acc-kristine', unit: 'unit-204', offset: 10, latestPaid: false, method: 'GCash' },
    { account: 'acc-carlo', unit: 'unit-101', offset: -6, latestPaid: true, method: 'Cash' },
    { account: 'acc-bianca', unit: 'unit-201', offset: 2, latestPaid: true, method: 'Maya' },
    { account: 'acc-jasmine', unit: 'unit-202', offset: -11, latestPaid: false, priorUnpaid: true, method: 'GCash' },
    { account: 'acc-samantha', unit: 'unit-r1', offset: 6, latestPaid: false, method: 'Cash' },
    { account: 'acc-dennis', unit: 'unit-r2', offset: -2, latestPaid: true, method: 'GCash' },
  ]

  /** Keeps a due date on a day every month has (1 to 28) without flipping Paid/Overdue status. */
  const dueDateFor = (offset: number): ISODate => {
    const target = parseISODate(D(offset))
    if (target.getDate() <= 28) return toISODate(target)
    return offset >= 0
      ? toISODate(new Date(target.getFullYear(), target.getMonth() + 1, 1))
      : toISODate(new Date(target.getFullYear(), target.getMonth(), 28))
  }

  const refDigits = (seed: number) => String(4_000_000_000 + ((seed * 7919) % 899_999_999))

  interface Draft {
    bill: Omit<Bill, 'billNo'>
    payment?: Omit<Payment, 'receiptNo'>
  }
  const drafts: Draft[] = []
  const agreements: RentalAgreement[] = []

  tenantSeeds.forEach((t, i) => {
    const u = unitById.get(t.unit)!
    const landlordId = properties.find((p) => p.id === u.propertyId)!.landlordId
    const latestDue = dueDateFor(t.offset)
    const agreementId = `agr-${t.account.replace('acc-', '')}`
    const startDate = D(-(150 + i * 18))
    agreements.push({
      id: agreementId,
      tenantId: t.account,
      unitId: u.id,
      startDate,
      endDate: addDays(addMonths(startDate, 12), -1),
      monthlyRent: u.monthlyRent,
      dueDay: parseISODate(latestDue).getDate(),
      securityDeposit: u.propertyId === 'prop-sampaguita' ? u.monthlyRent * 2 : u.monthlyRent,
      active: true,
    })

    for (let m = 3; m >= 0; m--) {
      const dueDate = addMonths(latestDue, -m)
      const paid = m === 0 ? t.latestPaid : !(t.priorUnpaid && m === 1)
      const billId = `bill-${i}-${m}`
      const issued = addDays(dueDate, -10)
      const bill: Omit<Bill, 'billNo'> = {
        id: billId,
        agreementId,
        tenantId: t.account,
        unitId: u.id,
        propertyId: u.propertyId,
        period: monthKey(dueDate),
        amountDue: u.monthlyRent,
        dueDate,
        issuedAt: stamp(issued > today ? today : issued, 9, 30),
        paymentId: null,
      }
      if (!paid) {
        drafts.push({ bill })
        continue
      }
      let datePaid: ISODate
      if (m > 0) datePaid = addDays(dueDate, [-2, -1, 0, 0, 1, 2][(i + m) % 6])
      else if (dueDate > today) datePaid = D(-(i % 2))
      else datePaid = addDays(dueDate, -1)
      const method: PaymentMethod = m % 2 === 0 ? t.method : (['Cash', 'GCash', 'Maya', 'Bank transfer'] as const)[(i + m) % 4]
      const reference =
        method === 'Cash'
          ? ''
          : method === 'GCash'
            ? `GCash ref ${refDigits(i * 10 + m).replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}`
            : method === 'Maya'
              ? `Maya ref ${refDigits(i * 10 + m).slice(0, 8)}`
              : `BDO transfer ${refDigits(i * 10 + m).slice(0, 9)}`
      const paymentId = `pay-${i}-${m}`
      bill.paymentId = paymentId
      drafts.push({
        bill,
        payment: {
          id: paymentId,
          billId,
          tenantId: t.account,
          propertyId: u.propertyId,
          datePaid,
          amount: u.monthlyRent,
          method,
          reference,
          confirmedBy: landlordId,
          confirmedAt: stamp(datePaid, 10 + ((i + m) % 6), 15),
        },
      })
    }
  })

  // Serial numbers follow the order things actually happened.
  const billSorted = [...drafts].sort((a, b) => a.bill.issuedAt.localeCompare(b.bill.issuedAt))
  const billNos = new Map(
    billSorted.map((d, n) => [d.bill.id, `BL-${new Date(d.bill.issuedAt).getFullYear()}-${pad4(n + 1)}`]),
  )
  const paymentSorted = drafts
    .filter((d): d is Draft & { payment: NonNullable<Draft['payment']> } => Boolean(d.payment))
    .sort((a, b) => a.payment.confirmedAt.localeCompare(b.payment.confirmedAt))
  const receiptNos = new Map(
    paymentSorted.map((d, n) => [d.payment.id, `RC-${new Date(d.payment.confirmedAt).getFullYear()}-${pad4(n + 1)}`]),
  )
  const bills: Bill[] = drafts.map((d) => ({ ...d.bill, billNo: billNos.get(d.bill.id)! }))
  const payments: Payment[] = paymentSorted.map((d) => ({ ...d.payment, receiptNo: receiptNos.get(d.payment.id)! }))

  // ---- Maintenance requests -------------------------------------------------
  let evtN = 0
  const ev = (
    kind: RequestEvent['kind'],
    byId: string,
    daysAgo: number,
    hour: number,
    extra: Partial<RequestEvent> = {},
  ): RequestEvent => ({ id: `evt-seed-${++evtN}`, kind, at: stamp(D(-daysAgo), hour, (evtN * 7) % 60), byId, ...extra })

  interface RequestSeed {
    key: string
    tenant: string
    unit: string
    title: string
    description: string
    daysAgo: number
    status: RequestStatus
    staff: string | null
    assignedDaysAgo: number | null
    events: RequestEvent[]
  }
  const L = 'acc-landlord'
  const requestSeeds: RequestSeed[] = [
    {
      key: 'r-roof',
      tenant: 'acc-samantha',
      unit: 'unit-r1',
      title: 'Roof leaks near the window',
      description: 'Water drips from the ceiling by the window whenever it rains. I moved my bed but the floor keeps getting wet.',
      daysAgo: 4,
      status: 'Pending',
      staff: null,
      assignedDaysAgo: null,
      events: [ev('submitted', 'acc-samantha', 4, 18, { status: 'Pending' })],
    },
    {
      key: 'r-gate',
      tenant: 'acc-rafael',
      unit: 'unit-1a',
      title: 'Front gate lock keeps sticking',
      description: 'The key turns halfway and then jams. I have to wiggle the gate before it opens. It got worse this month.',
      daysAgo: 40,
      status: 'Resolved',
      staff: 'acc-staff-eddie',
      assignedDaysAgo: 39,
      events: [
        ev('submitted', 'acc-rafael', 40, 19, { status: 'Pending' }),
        ev('assigned', L, 39, 9, { staffId: 'acc-staff-eddie' }),
        ev('status', 'acc-staff-eddie', 38, 15, { status: 'In Progress', note: 'Lock cylinder is worn. Cleaning and oiling it first.' }),
        ev('status', 'acc-staff-eddie', 37, 11, { status: 'Resolved', note: 'Replaced the lock cylinder and gave Rafael two new keys. Gate opens smoothly.' }),
      ],
    },
    {
      key: 'r-doorknob',
      tenant: 'acc-juan',
      unit: 'unit-2b',
      title: 'Loose bedroom doorknob',
      description: 'The doorknob in the bedroom wobbles and sometimes comes off in my hand. The door will not lock anymore.',
      daysAgo: 24,
      status: 'Resolved',
      staff: 'acc-staff-eddie',
      assignedDaysAgo: 23,
      events: [
        ev('submitted', 'acc-juan', 24, 20, { status: 'Pending' }),
        ev('assigned', L, 23, 8, { staffId: 'acc-staff-eddie' }),
        ev('status', 'acc-staff-eddie', 22, 14, { status: 'In Progress', note: 'Checked the knob. Screws are stripped.' }),
        ev('status', 'acc-staff-eddie', 21, 10, { status: 'Resolved', note: 'Tightened the mounting and replaced the strike plate. Door locks and closes properly.' }),
      ],
    },
    {
      key: 'r-window',
      tenant: 'acc-carlo',
      unit: 'unit-101',
      title: 'Broken window latch in Room 101',
      description: 'The latch on the window by the door snapped off. The window cannot be locked at night.',
      daysAgo: 15,
      status: 'Resolved',
      staff: 'acc-staff-jun',
      assignedDaysAgo: 14,
      events: [
        ev('submitted', 'acc-carlo', 15, 21, { status: 'Pending' }),
        ev('assigned', L, 14, 9, { staffId: 'acc-staff-jun' }),
        ev('status', 'acc-staff-jun', 12, 13, { status: 'Resolved', note: 'Installed a new latch and checked the other windows in the room.' }),
      ],
    },
    {
      key: 'r-aircon',
      tenant: 'acc-kristine',
      unit: 'unit-204',
      title: 'Aircon is not cooling',
      description: 'The aircon in Room 204 blows warm air even on the coldest setting. It also drips water on the floor.',
      daysAgo: 8,
      status: 'In Progress',
      staff: 'acc-staff-jun',
      assignedDaysAgo: 7,
      events: [
        ev('submitted', 'acc-kristine', 8, 16, { status: 'Pending' }),
        ev('assigned', L, 7, 10, { staffId: 'acc-staff-jun' }),
        ev('status', 'acc-staff-jun', 6, 14, { status: 'In Progress', note: 'Checked the unit. It needs cleaning and a refrigerant top-up.' }),
        ev('note', 'acc-staff-jun', 2, 11, { note: 'Waiting for the refrigerant to arrive. Will finish the job once it is delivered.' }),
      ],
    },
    {
      key: 'r-faucet',
      tenant: 'acc-juan',
      unit: 'unit-2b',
      title: 'Leaking kitchen faucet',
      description: 'The faucet under the kitchen sink drips all day and the cabinet below is getting wet. It started after the water interruption last week.',
      daysAgo: 6,
      status: 'In Progress',
      staff: 'acc-staff-eddie',
      assignedDaysAgo: 5,
      events: [
        ev('submitted', 'acc-juan', 6, 8, { status: 'Pending' }),
        ev('assigned', L, 5, 9, { staffId: 'acc-staff-eddie' }),
        ev('status', 'acc-staff-eddie', 4, 14, { status: 'In Progress', note: 'On site. The washer is worn out. Buying a replacement part.' }),
        ev('note', 'acc-staff-eddie', 3, 11, { note: 'Replaced the washer. Watching for leaks for one more day before closing this.' }),
      ],
    },
    {
      key: 'r-outlet',
      tenant: 'acc-jasmine',
      unit: 'unit-202',
      title: 'Outlet beside the bed sparks',
      description: 'The outlet next to my bed sparked when I plugged in a charger. I stopped using it and unplugged everything.',
      daysAgo: 2,
      status: 'In Progress',
      staff: 'acc-staff-eddie',
      assignedDaysAgo: 2,
      events: [
        ev('submitted', 'acc-jasmine', 2, 13, { status: 'Pending' }),
        ev('assigned', L, 2, 15, { staffId: 'acc-staff-eddie' }),
        ev('status', 'acc-staff-eddie', 1, 9, { status: 'In Progress', note: 'Isolated the circuit. Replacing the outlet and checking the wiring tomorrow.' }),
      ],
    },
    {
      key: 'r-ceiling',
      tenant: 'acc-paolo',
      unit: 'unit-1c',
      title: 'Ceiling stain after the rain',
      description: 'A brown stain on the bedroom ceiling is getting bigger. It showed up after the heavy rain on Tuesday.',
      daysAgo: 2,
      status: 'Pending',
      staff: 'acc-staff-jun',
      assignedDaysAgo: 0,
      events: [
        ev('submitted', 'acc-paolo', 2, 17, { status: 'Pending' }),
        ev('assigned', L, 0, 8, { staffId: 'acc-staff-jun' }),
      ],
    },
    {
      key: 'r-drain',
      tenant: 'acc-mark',
      unit: 'unit-2a',
      title: 'Bathroom drain is clogged',
      description: 'Water pools in the shower and takes more than an hour to go down. There is a bad smell from the drain.',
      daysAgo: 3,
      status: 'Pending',
      staff: null,
      assignedDaysAgo: null,
      events: [ev('submitted', 'acc-mark', 3, 7, { status: 'Pending' })],
    },
    {
      key: 'r-hotwater',
      tenant: 'acc-angela',
      unit: 'unit-3a',
      title: 'No hot water in the shower',
      description: 'The water heater does not turn on. The indicator light is off and the breaker looks fine.',
      daysAgo: 1,
      status: 'Pending',
      staff: null,
      assignedDaysAgo: null,
      events: [ev('submitted', 'acc-angela', 1, 6, { status: 'Pending' })],
    },
  ]

  const requests: MaintenanceRequest[] = [...requestSeeds]
    .sort((a, b) => b.daysAgo - a.daysAgo)
    .map((r, n) => {
      const u = unitById.get(r.unit)!
      return {
        id: `req-${r.key}`,
        refNo: `MR-${new Date().getFullYear()}-${pad4(n + 1)}`,
        tenantId: r.tenant,
        unitId: r.unit,
        propertyId: u.propertyId,
        title: r.title,
        description: r.description,
        dateReported: D(-r.daysAgo),
        status: r.status,
        assignedStaffId: r.staff,
        assignedAt: r.assignedDaysAgo === null ? null : stamp(D(-r.assignedDaysAgo), 9, 40),
        events: r.events,
      }
    })

  // ---- Announcements --------------------------------------------------------
  const note = (
    id: string,
    propertyId: string,
    landlordId: string,
    title: string,
    body: string,
    daysAgo: number,
    hour: number,
  ): Announcement => ({ id, propertyId, landlordId, title, body, postedAt: stamp(D(-daysAgo), hour, 20) })

  const announcements: Announcement[] = [
    note('ann-water', 'prop-sampaguita', 'acc-landlord', 'Water interruption this Saturday', 'The water district will shut off the supply from 9 AM to 1 PM this Saturday for pipe repairs. Please store enough water beforehand.', 2, 16),
    note('ann-quiet', 'prop-sampaguita', 'acc-landlord', 'Quiet hours reminder', 'Quiet hours are 10 PM to 6 AM. Please keep visitors and noise down so everyone can rest.', 12, 18),
    note('ann-record', 'prop-sampaguita', 'acc-landlord', 'Rent shows as Paid once I confirm it', 'RentLink marks a bill Paid only after I confirm your payment. If you pay by GCash or bank transfer, keep your reference number in case something needs checking.', 20, 10),
    note('ann-fire', 'prop-kabalikat', 'acc-landlord', 'Fire drill this Friday, 4 PM', 'Everyone please gather at the ground-floor lobby when the alarm sounds. Take your phone and room key, and leave bags behind.', 1, 17),
    note('ann-curfew', 'prop-kabalikat', 'acc-landlord', 'Visitors must leave by 9 PM', 'Please register all guests in the lobby logbook and make sure they leave by 9 PM.', 9, 11),
    note('ann-garbage', 'prop-lim', 'acc-landlord-2', 'Garbage collection moved to Wednesdays', 'Starting this week, garbage is collected on Wednesday mornings. Please bag your trash and leave it by the gate before 7 AM.', 5, 15),
  ]

  return {
    accounts,
    properties,
    units,
    agreements,
    bills,
    payments,
    requests,
    announcements,
    counters: { bill: bills.length, receipt: payments.length, request: requests.length, id: 1000 },
  }
}

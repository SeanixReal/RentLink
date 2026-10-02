/**
 * RentLink domain model.
 *
 * Mirrors the SRS entities (accounts, properties, units, rental agreements,
 * bills, payments/receipts, maintenance requests, announcements). When the
 * Supabase/PostgreSQL backend arrives, each interface here becomes a table.
 */

/** YYYY-MM-DD (a calendar date, no time zone) */
export type ISODate = string
/** Full ISO 8601 timestamp */
export type ISODateTime = string

export const ROLES = ['admin', 'landlord', 'tenant', 'staff'] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'System Admin',
  landlord: 'Landlord / Property Manager',
  tenant: 'Tenant',
  staff: 'Maintenance Staff',
}

export interface Account {
  id: string
  name: string
  email: string
  /**
   * PROTOTYPE ONLY. There is no backend, so mock credentials sit in plain text.
   * Production stores a salted hash only (NFR-02, SR-01).
   */
  password: string
  contactNumber: string
  role: Role
  active: boolean
  createdAt: ISODateTime
}

export const PROPERTY_TYPES = ['Apartment', 'Dormitory', 'Boarding house'] as const
export type PropertyType = (typeof PROPERTY_TYPES)[number]

export interface Property {
  id: string
  landlordId: string
  name: string
  address: string
  type: PropertyType
}

export interface Unit {
  id: string
  propertyId: string
  /** e.g. "Unit 2B", "Room 204" */
  label: string
  description: string
  monthlyRent: number
  active: boolean
}

/** Links one tenant account to one unit (one active agreement per tenant and per unit in Version 1). */
export interface RentalAgreement {
  id: string
  tenantId: string
  unitId: string
  startDate: ISODate
  endDate: ISODate
  monthlyRent: number
  /** Day of the month rent falls due (1 to 28) */
  dueDay: number
  securityDeposit: number
  /** false once the landlord deactivates the record; bills and receipts stay on file */
  active: boolean
}

export const BILL_STATUSES = ['Unpaid', 'Paid', 'Overdue'] as const
export type BillStatus = (typeof BILL_STATUSES)[number]

export interface Bill {
  id: string
  billNo: string
  agreementId: string
  tenantId: string
  unitId: string
  propertyId: string
  /** Billing period as YYYY-MM */
  period: string
  amountDue: number
  dueDate: ISODate
  issuedAt: ISODateTime
  /** Set when the landlord confirms payment. Status is derived (see billStatus). */
  paymentId: string | null
}

export const PAYMENT_METHODS = ['Cash', 'GCash', 'Maya', 'Bank transfer', 'Other'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

/** A confirmed payment. Each one is also the digital receipt (FR-05). Immutable once confirmed. */
export interface Payment {
  id: string
  receiptNo: string
  billId: string
  tenantId: string
  propertyId: string
  datePaid: ISODate
  amount: number
  method: PaymentMethod
  reference: string
  confirmedBy: string
  confirmedAt: ISODateTime
}

export const REQUEST_STATUSES = ['Pending', 'In Progress', 'Resolved'] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export type RequestEventKind = 'submitted' | 'assigned' | 'reassigned' | 'status' | 'note'

/** One entry in a request's timeline. Keeps who did it and when (BR-10). */
export interface RequestEvent {
  id: string
  kind: RequestEventKind
  at: ISODateTime
  byId: string
  /** For 'submitted' and 'status' events */
  status?: RequestStatus
  /** For 'assigned' and 'reassigned' events */
  staffId?: string
  /** Repair note, resolution, or an optional remark on a status change */
  note?: string
}

export interface MaintenanceRequest {
  id: string
  refNo: string
  tenantId: string
  unitId: string
  propertyId: string
  title: string
  description: string
  dateReported: ISODate
  status: RequestStatus
  assignedStaffId: string | null
  assignedAt: ISODateTime | null
  events: RequestEvent[]
}

export interface Announcement {
  id: string
  propertyId: string
  landlordId: string
  title: string
  body: string
  postedAt: ISODateTime
}

/** The whole mock database. */
export interface DB {
  accounts: Account[]
  properties: Property[]
  units: Unit[]
  agreements: RentalAgreement[]
  bills: Bill[]
  payments: Payment[]
  requests: MaintenanceRequest[]
  announcements: Announcement[]
  /** Running counters for human-readable serial numbers */
  counters: { bill: number; receipt: number; request: number; id: number }
}

/** Result of a domain command. The UI shows `message` and per-field `errors`. */
export type CommandResult<T = undefined> =
  | { ok: true; db: DB; data: T }
  | { ok: false; message: string; errors?: Record<string, string> }

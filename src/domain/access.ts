/**
 * Role-based access rules (FR-10, BR-03).
 *
 * Admins manage accounts and roles. Landlords reach their own properties.
 * Tenants reach their own records. Staff reach only requests assigned to them.
 * The prototype enforces these on the client; production enforces them in the
 * database (Supabase row-level security).
 */
import type { Account, Bill, DB, MaintenanceRequest, Payment, Property, RentalAgreement } from './types'

export function landlordProperties(db: DB, landlordId: string): Property[] {
  return db.properties.filter((p) => p.landlordId === landlordId)
}

export function landlordPropertyIds(db: DB, landlordId: string): Set<string> {
  return new Set(landlordProperties(db, landlordId).map((p) => p.id))
}

/** The tenant's current rental, if any. */
export function activeAgreementOf(db: DB, tenantId: string): RentalAgreement | undefined {
  return db.agreements.find((a) => a.tenantId === tenantId && a.active)
}

export function activeAgreementForUnit(db: DB, unitId: string): RentalAgreement | undefined {
  return db.agreements.find((a) => a.unitId === unitId && a.active)
}

export function ownsProperty(db: DB, account: Account, propertyId: string): boolean {
  return account.role === 'landlord' && landlordPropertyIds(db, account.id).has(propertyId)
}

export function canViewBill(db: DB, account: Account, bill: Bill): boolean {
  if (account.role === 'tenant') return bill.tenantId === account.id
  if (account.role === 'landlord') return ownsProperty(db, account, bill.propertyId)
  return false
}

export function canViewPayment(db: DB, account: Account, payment: Payment): boolean {
  if (account.role === 'tenant') return payment.tenantId === account.id
  if (account.role === 'landlord') return ownsProperty(db, account, payment.propertyId)
  return false
}

export function canViewRequest(db: DB, account: Account, request: MaintenanceRequest): boolean {
  switch (account.role) {
    case 'tenant':
      return request.tenantId === account.id
    case 'landlord':
      return ownsProperty(db, account, request.propertyId)
    case 'staff':
      return request.assignedStaffId === account.id
    default:
      return false
  }
}

/** Can this account change the request's status? (BR-09) */
export function canUpdateRequest(db: DB, account: Account, request: MaintenanceRequest): boolean {
  if (account.role === 'landlord') return ownsProperty(db, account, request.propertyId)
  if (account.role === 'staff') return request.assignedStaffId === account.id
  return false
}

/** Tenants who have an active agreement at the property, plus the accounts' agreements. */
export function tenantsOfProperty(db: DB, propertyId: string): Account[] {
  const unitIds = new Set(db.units.filter((u) => u.propertyId === propertyId).map((u) => u.id))
  const tenantIds = new Set(db.agreements.filter((a) => a.active && unitIds.has(a.unitId)).map((a) => a.tenantId))
  return db.accounts.filter((a) => tenantIds.has(a.id))
}

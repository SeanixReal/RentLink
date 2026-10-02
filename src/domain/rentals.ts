/**
 * Rentals module: properties, units, tenants and rental agreements (FR-02, SR-02).
 * Version 1 rule: each tenant rents one unit under one landlord at a time.
 */
import { activeAgreementForUnit, activeAgreementOf, ownsProperty } from './access'
import { buildAccount, validateAccountInput } from './accounts'
import { isValidISODate } from './dates'
import { allocateId, fail, hasErrors, isContactNumber, ok } from './common'
import type {
  Account,
  CommandResult,
  DB,
  ISODate,
  Property,
  PropertyType,
  RentalAgreement,
  Unit,
} from './types'
import { PROPERTY_TYPES } from './types'

const MAX_RENT = 1_000_000

export interface PropertyInput {
  name: string
  address: string
  type: PropertyType
}

export function addProperty(db: DB, actor: Account, input: PropertyInput): CommandResult<Property> {
  if (actor.role !== 'landlord') return fail('Only landlords can add properties.')
  const errors: Record<string, string> = {}
  if (input.name.trim().length < 2) errors.name = 'Enter the property name.'
  if (input.address.trim().length < 5) errors.address = 'Enter the property address.'
  if (!PROPERTY_TYPES.includes(input.type)) errors.type = 'Choose a property type.'
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)
  const { id, counters } = allocateId(db, 'prop')
  const property: Property = {
    id,
    landlordId: actor.id,
    name: input.name.trim(),
    address: input.address.trim(),
    type: input.type,
  }
  return ok({ ...db, properties: [...db.properties, property], counters }, property)
}

export interface UnitInput {
  propertyId: string
  label: string
  description: string
  monthlyRent: number
}

function validateUnit(db: DB, input: UnitInput, ignoreUnitId?: string): Record<string, string> {
  const errors: Record<string, string> = {}
  if (input.label.trim().length < 1) errors.label = 'Enter the unit name, for example Unit 2B.'
  else if (
    db.units.some(
      (u) =>
        u.id !== ignoreUnitId &&
        u.propertyId === input.propertyId &&
        u.label.trim().toLowerCase() === input.label.trim().toLowerCase(),
    )
  )
    errors.label = 'This property already has a unit with that name.'
  if (!Number.isFinite(input.monthlyRent) || input.monthlyRent <= 0 || input.monthlyRent > MAX_RENT)
    errors.monthlyRent = 'Enter the monthly rent in pesos.'
  return errors
}

export function addUnit(db: DB, actor: Account, input: UnitInput): CommandResult<Unit> {
  if (!ownsProperty(db, actor, input.propertyId)) return fail('You can only add units to your own properties.')
  const errors = validateUnit(db, input)
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)
  const { id, counters } = allocateId(db, 'unit')
  const unit: Unit = {
    id,
    propertyId: input.propertyId,
    label: input.label.trim(),
    description: input.description.trim(),
    monthlyRent: input.monthlyRent,
    active: true,
  }
  return ok({ ...db, units: [...db.units, unit], counters }, unit)
}

export function updateUnit(
  db: DB,
  actor: Account,
  id: string,
  input: Omit<UnitInput, 'propertyId'>,
): CommandResult<Unit> {
  const unit = db.units.find((u) => u.id === id)
  if (!unit || !ownsProperty(db, actor, unit.propertyId)) return fail('You can only update units in your own properties.')
  const errors = validateUnit(db, { ...input, propertyId: unit.propertyId }, id)
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)
  const updated: Unit = {
    ...unit,
    label: input.label.trim(),
    description: input.description.trim(),
    monthlyRent: input.monthlyRent,
  }
  return ok({ ...db, units: db.units.map((u) => (u.id === id ? updated : u)) }, updated)
}

export function setUnitActive(db: DB, actor: Account, id: string, active: boolean): CommandResult<Unit> {
  const unit = db.units.find((u) => u.id === id)
  if (!unit || !ownsProperty(db, actor, unit.propertyId)) return fail('You can only update units in your own properties.')
  if (!active && activeAgreementForUnit(db, id))
    return fail('This unit has a tenant. Deactivate the tenant’s rental first.')
  const updated: Unit = { ...unit, active }
  return ok({ ...db, units: db.units.map((u) => (u.id === id ? updated : u)) }, updated)
}

export interface AgreementInput {
  unitId: string
  startDate: ISODate
  endDate: ISODate
  monthlyRent: number
  dueDay: number
  securityDeposit: number
}

function validateAgreement(
  db: DB,
  actor: Account,
  input: AgreementInput,
  ignoreAgreementId?: string,
): Record<string, string> {
  const errors: Record<string, string> = {}
  const unit = db.units.find((u) => u.id === input.unitId)
  if (!unit) errors.unitId = 'Choose a unit.'
  else if (!ownsProperty(db, actor, unit.propertyId)) errors.unitId = 'Choose a unit in one of your properties.'
  else if (!unit.active) errors.unitId = 'This unit is deactivated.'
  else {
    const occupant = activeAgreementForUnit(db, unit.id)
    if (occupant && occupant.id !== ignoreAgreementId) errors.unitId = 'This unit already has a tenant.'
  }
  if (!isValidISODate(input.startDate)) errors.startDate = 'Enter the lease start date.'
  if (!isValidISODate(input.endDate)) errors.endDate = 'Enter the lease end date.'
  else if (isValidISODate(input.startDate) && input.endDate <= input.startDate)
    errors.endDate = 'The end date must be after the start date.'
  if (!Number.isFinite(input.monthlyRent) || input.monthlyRent <= 0 || input.monthlyRent > MAX_RENT)
    errors.monthlyRent = 'Enter the monthly rent in pesos.'
  if (!Number.isInteger(input.dueDay) || input.dueDay < 1 || input.dueDay > 28)
    errors.dueDay = 'Choose a day from 1 to 28.'
  if (!Number.isFinite(input.securityDeposit) || input.securityDeposit < 0)
    errors.securityDeposit = 'Enter 0 if there is no deposit.'
  return errors
}

export type TenantAccountInput =
  | { mode: 'new'; name: string; email: string; contactNumber: string; password: string }
  | { mode: 'existing'; accountId: string }

/** Registers (or links) a tenant and creates their rental agreement in one step (FR-02). */
export function addTenant(
  db: DB,
  actor: Account,
  tenant: TenantAccountInput,
  agreement: AgreementInput,
): CommandResult<RentalAgreement> {
  if (actor.role !== 'landlord') return fail('Only landlords can add tenants.')
  const errors = validateAgreement(db, actor, agreement)

  let working = db
  let tenantId = ''
  if (tenant.mode === 'new') {
    const accountErrors = validateAccountInput(
      db,
      { name: tenant.name, email: tenant.email, password: tenant.password, contactNumber: tenant.contactNumber, role: 'tenant' },
      ['tenant'],
    )
    Object.assign(errors, accountErrors)
    if (!hasErrors(accountErrors)) {
      const built = buildAccount(db, {
        name: tenant.name,
        email: tenant.email,
        password: tenant.password,
        contactNumber: tenant.contactNumber,
        role: 'tenant',
      })
      working = { ...db, accounts: [...db.accounts, built.account], counters: built.counters }
      tenantId = built.account.id
    }
  } else {
    const existing = db.accounts.find((a) => a.id === tenant.accountId && a.role === 'tenant')
    if (!existing) errors.accountId = 'Choose a registered tenant account.'
    else if (!existing.active) errors.accountId = 'This account is deactivated.'
    else if (activeAgreementOf(db, existing.id)) errors.accountId = 'This tenant already rents a unit.'
    else tenantId = existing.id
  }
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const unit = db.units.find((u) => u.id === agreement.unitId)!
  const { id, counters } = allocateId(working, 'agr')
  const record: RentalAgreement = {
    id,
    tenantId,
    unitId: unit.id,
    startDate: agreement.startDate,
    endDate: agreement.endDate,
    monthlyRent: agreement.monthlyRent,
    dueDay: agreement.dueDay,
    securityDeposit: agreement.securityDeposit,
    active: true,
  }
  return ok({ ...working, agreements: [...working.agreements, record], counters }, record)
}

export interface TenantUpdate extends AgreementInput {
  name: string
  contactNumber: string
}

export function updateTenant(
  db: DB,
  actor: Account,
  agreementId: string,
  input: TenantUpdate,
): CommandResult<RentalAgreement> {
  const current = db.agreements.find((a) => a.id === agreementId)
  const currentUnit = current && db.units.find((u) => u.id === current.unitId)
  if (!current || !currentUnit || !ownsProperty(db, actor, currentUnit.propertyId))
    return fail('You can only update tenants in your own properties.')

  const errors = validateAgreement(db, actor, input, agreementId)
  if (input.name.trim().length < 2) errors.name = 'Enter the tenant’s full name.'
  if (!isContactNumber(input.contactNumber)) errors.contactNumber = 'Enter a contact number, for example 0917 123 4567.'
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const updated: RentalAgreement = {
    ...current,
    unitId: input.unitId,
    startDate: input.startDate,
    endDate: input.endDate,
    monthlyRent: input.monthlyRent,
    dueDay: input.dueDay,
    securityDeposit: input.securityDeposit,
  }
  return ok(
    {
      ...db,
      accounts: db.accounts.map((a) =>
        a.id === current.tenantId ? { ...a, name: input.name.trim(), contactNumber: input.contactNumber.trim() } : a,
      ),
      agreements: db.agreements.map((a) => (a.id === agreementId ? updated : a)),
    },
    updated,
  )
}

/** Deactivating ends the rental and frees the unit. Bills and receipts stay on file. */
export function setAgreementActive(
  db: DB,
  actor: Account,
  agreementId: string,
  active: boolean,
): CommandResult<RentalAgreement> {
  const current = db.agreements.find((a) => a.id === agreementId)
  const unit = current && db.units.find((u) => u.id === current.unitId)
  if (!current || !unit || !ownsProperty(db, actor, unit.propertyId))
    return fail('You can only update tenants in your own properties.')
  if (active) {
    if (!unit.active) return fail('This unit is deactivated. Reactivate the unit first.')
    const occupant = activeAgreementForUnit(db, unit.id)
    if (occupant && occupant.id !== current.id) return fail('This unit now has another tenant.')
    if (activeAgreementOf(db, current.tenantId)) return fail('This tenant already rents another unit.')
  }
  const updated: RentalAgreement = { ...current, active }
  return ok({ ...db, agreements: db.agreements.map((a) => (a.id === agreementId ? updated : a)) }, updated)
}

/** Registered tenant accounts that are not linked to a unit yet. */
export function unlinkedTenants(db: DB): Account[] {
  return db.accounts.filter((a) => a.role === 'tenant' && a.active && !activeAgreementOf(db, a.id))
}

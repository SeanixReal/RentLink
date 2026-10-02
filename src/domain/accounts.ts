/** Accounts module: registration, sign-in, and admin account management (FR-01, FR-11, BR-01, BR-02). */
import { nowISO } from './dates'
import {
  MIN_PASSWORD_LENGTH,
  allocateId,
  fail,
  hasErrors,
  isContactNumber,
  isEmail,
  normalizeEmail,
  ok,
} from './common'
import type { Account, CommandResult, DB, Role } from './types'
import { ROLES } from './types'

/** Roles anyone may pick when registering publicly (BR-01). */
export const PUBLIC_ROLES: Role[] = ['landlord', 'tenant']

export type AuthResult =
  | { ok: true; account: Account }
  | { ok: false; reason: 'invalid' | 'deactivated' }

/**
 * Checks credentials. A wrong email and a wrong password are indistinguishable
 * to the caller (the SRS forbids revealing which field was wrong). A deactivated
 * account is only reported once the credentials were correct (BR-02).
 */
export function authenticate(db: DB, email: string, password: string): AuthResult {
  const account = db.accounts.find((a) => a.email === normalizeEmail(email))
  if (!account || account.password !== password) return { ok: false, reason: 'invalid' }
  if (!account.active) return { ok: false, reason: 'deactivated' }
  return { ok: true, account }
}

export interface AccountInput {
  name: string
  email: string
  password: string
  contactNumber: string
  role: Role
}

export function validateAccountInput(db: DB, input: AccountInput, allowedRoles: Role[]): Record<string, string> {
  const errors: Record<string, string> = {}
  if (input.name.trim().length < 2) errors.name = 'Enter the full name.'
  if (!isEmail(input.email)) errors.email = 'Enter a valid email address.'
  else if (db.accounts.some((a) => a.email === normalizeEmail(input.email)))
    errors.email = 'An account with this email address already exists.'
  if (input.password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  if (!isContactNumber(input.contactNumber)) errors.contactNumber = 'Enter a contact number, for example 0917 123 4567.'
  if (!allowedRoles.includes(input.role)) errors.role = 'Choose a role.'
  return errors
}

export function buildAccount(db: DB, input: AccountInput): { account: Account; counters: DB['counters'] } {
  const { id, counters } = allocateId(db, 'acc')
  return {
    counters,
    account: {
      id,
      name: input.name.trim(),
      email: normalizeEmail(input.email),
      password: input.password,
      contactNumber: input.contactNumber.trim(),
      role: input.role,
      active: true,
      createdAt: nowISO(),
    },
  }
}

/** Public sign-up. Landlord or Tenant only (BR-01). */
export function registerAccount(db: DB, input: AccountInput): CommandResult<Account> {
  const errors = validateAccountInput(db, input, PUBLIC_ROLES)
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)
  const { account, counters } = buildAccount(db, input)
  return ok({ ...db, accounts: [...db.accounts, account], counters }, account)
}

/** Admin-provisioned account. Any role (BR-01, FR-11). */
export function createAccount(db: DB, actor: Account, input: AccountInput): CommandResult<Account> {
  if (actor.role !== 'admin') return fail('Only a System Admin can create accounts.')
  const errors = validateAccountInput(db, input, [...ROLES])
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)
  const { account, counters } = buildAccount(db, input)
  return ok({ ...db, accounts: [...db.accounts, account], counters }, account)
}

/** True when the account owns or is linked to records that a role change would orphan. */
export function hasLinkedRecords(db: DB, account: Account): boolean {
  switch (account.role) {
    case 'landlord':
      return db.properties.some((p) => p.landlordId === account.id)
    case 'tenant':
      return db.agreements.some((a) => a.tenantId === account.id) || db.requests.some((r) => r.tenantId === account.id)
    case 'staff':
      return db.requests.some((r) => r.assignedStaffId === account.id)
    default:
      return false
  }
}

export function activeAdminCount(db: DB): number {
  return db.accounts.filter((a) => a.role === 'admin' && a.active).length
}

export interface AccountPatch {
  name: string
  contactNumber: string
  role: Role
}

export function updateAccount(db: DB, actor: Account, id: string, patch: AccountPatch): CommandResult<Account> {
  if (actor.role !== 'admin') return fail('Only a System Admin can update accounts.')
  const target = db.accounts.find((a) => a.id === id)
  if (!target) return fail('That account no longer exists.')

  const errors: Record<string, string> = {}
  if (patch.name.trim().length < 2) errors.name = 'Enter the full name.'
  if (!isContactNumber(patch.contactNumber)) errors.contactNumber = 'Enter a contact number, for example 0917 123 4567.'
  if (patch.role !== target.role) {
    if (hasLinkedRecords(db, target))
      errors.role = 'This account has linked records, so its role can’t change. Deactivate it instead.'
    else if (target.role === 'admin' && target.active && activeAdminCount(db) <= 1)
      errors.role = 'RentLink needs at least one active System Admin.'
    else if (target.id === actor.id) errors.role = 'You can’t change your own role.'
  }
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const updated: Account = { ...target, name: patch.name.trim(), contactNumber: patch.contactNumber.trim(), role: patch.role }
  return ok({ ...db, accounts: db.accounts.map((a) => (a.id === id ? updated : a)) }, updated)
}

export function setAccountActive(db: DB, actor: Account, id: string, active: boolean): CommandResult<Account> {
  if (actor.role !== 'admin') return fail('Only a System Admin can activate or deactivate accounts.')
  const target = db.accounts.find((a) => a.id === id)
  if (!target) return fail('That account no longer exists.')
  if (!active) {
    if (target.id === actor.id) return fail('You can’t deactivate your own account.')
    if (target.role === 'admin' && activeAdminCount(db) <= 1)
      return fail('RentLink needs at least one active System Admin.')
  }
  const updated: Account = { ...target, active }
  return ok({ ...db, accounts: db.accounts.map((a) => (a.id === id ? updated : a)) }, updated)
}

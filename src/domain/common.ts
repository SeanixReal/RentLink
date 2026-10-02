import type { Account, CommandResult, DB } from './types'

export function fail(message: string, errors?: Record<string, string>): CommandResult<never> {
  return { ok: false, message, errors }
}

export function ok<T>(db: DB, data: T): CommandResult<T> {
  return { ok: true, db, data }
}

export const pad4 = (n: number) => String(n).padStart(4, '0')

/** Allocates the next internal id, returning the id and the updated counters. */
export function allocateId(db: DB, prefix: string): { id: string; counters: DB['counters'] } {
  const n = db.counters.id + 1
  return { id: `${prefix}-${n}`, counters: { ...db.counters, id: n } }
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/** Accepts the usual ways Filipinos write a phone number: 0917 123 4567, +63 917 123 4567, (02) 8123 4567. */
export function isContactNumber(value: string): boolean {
  const digits = value.replace(/[^\d]/g, '')
  return /^[\d\s()+-]+$/.test(value.trim()) && digits.length >= 7 && digits.length <= 13
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function accountById(db: DB, id: string): Account | undefined {
  return db.accounts.find((a) => a.id === id)
}

export function hasErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0
}

export const MIN_PASSWORD_LENGTH = 8

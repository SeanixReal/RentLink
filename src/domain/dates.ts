import type { ISODate, ISODateTime } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayISO(): ISODate {
  return toISODate(new Date())
}

export function nowISO(): ISODateTime {
  return new Date().toISOString()
}

/** Parses YYYY-MM-DD as a local calendar date (never shifted by time zone). */
export function parseISODate(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isValidISODate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  return toISODate(parseISODate(s)) === s
}

export function addDays(s: ISODate, n: number): ISODate {
  const d = parseISODate(s)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

/** Adds whole months, keeping the day of month where possible and clamping to the month's last day. */
export function addMonths(s: ISODate, n: number): ISODate {
  const d = parseISODate(s)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + n)
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(day, lastDay))
  return toISODate(d)
}

/** Whole days from a to b (b minus a). */
export function daysBetween(a: ISODate, b: ISODate): number {
  const ms = parseISODate(b).getTime() - parseISODate(a).getTime()
  return Math.round(ms / 86_400_000)
}

/** YYYY-MM for a date. */
export function monthKey(s: ISODate): string {
  return s.slice(0, 7)
}

/** The due date for a billing period (YYYY-MM) and a due day, clamped to the month's length. */
export function dueDateFor(period: string, dueDay: number): ISODate {
  const [y, m] = period.split('-').map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  return `${y}-${pad(m)}-${pad(Math.min(dueDay, lastDay))}`
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const dateLongFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const monthShortFmt = new Intl.DateTimeFormat('en-US', { month: 'short' })
const weekdayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

function asDate(s: ISODate | ISODateTime): Date {
  return s.length <= 10 ? parseISODate(s) : new Date(s)
}

/** "Oct 4, 2026" */
export function formatDate(s: ISODate | ISODateTime): string {
  return dateFmt.format(asDate(s))
}

/** "October 4, 2026" */
export function formatDateLong(s: ISODate | ISODateTime): string {
  return dateLongFmt.format(asDate(s))
}

/** "Oct 4, 2026 · 3:12 PM" */
export function formatDateTime(iso: ISODateTime): string {
  const d = new Date(iso)
  return `${dateFmt.format(d)} · ${timeFmt.format(d)}`
}

/** "3:12 PM" */
export function formatTime(iso: ISODateTime): string {
  return timeFmt.format(new Date(iso))
}

/** "October 2026" for a YYYY-MM period. */
export function periodLabel(period: string): string {
  const [y, m] = period.split('-').map(Number)
  return monthFmt.format(new Date(y, m - 1, 1))
}

/** "Oct 1 to Oct 31, 2026" for a YYYY-MM period. */
export function periodRange(period: string): string {
  const [y, m] = period.split('-').map(Number)
  const last = new Date(y, m, 0).getDate()
  const mon = monthShortFmt.format(new Date(y, m - 1, 1))
  return `${mon} 1 to ${mon} ${last}, ${y}`
}

/** "Sat" */
export function weekday(s: ISODate): string {
  return weekdayFmt.format(parseISODate(s))
}

/** "Today", "Tomorrow", "Yesterday", "in 3 days", "5 days ago". */
export function relativeDay(s: ISODate | ISODateTime, today: ISODate = todayISO()): string {
  const day = s.length <= 10 ? s : toISODate(new Date(s))
  const n = daysBetween(today, day)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n === -1) return 'Yesterday'
  return n > 0 ? `in ${n} days` : `${-n} days ago`
}

/** 1st, 2nd, 3rd, 4th ... */
export function ordinal(n: number): string {
  const suffix = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${suffix[(v - 20) % 10] || suffix[v] || suffix[0]}`
}

/** Local timestamp for a calendar date at the given time, as ISO. */
export function at(s: ISODate, hour: number, minute = 0): ISODateTime {
  const d = parseISODate(s)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

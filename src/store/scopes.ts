/**
 * Role-scoped views of the mock database.
 *
 * Each hook returns only what that role may see (FR-10, BR-03):
 * landlords their own properties, tenants their own records,
 * staff only requests assigned to them, admins the account list.
 */
import { useMemo } from 'react'
import { activeAgreementOf } from '@/domain/access'
import { billStatus } from '@/domain/billing'
import { monthKey, todayISO } from '@/domain/dates'
import { isOpen } from '@/domain/maintenance'
import type {
  Account,
  Announcement,
  Bill,
  ISODateTime,
  MaintenanceRequest,
  Payment,
  Property,
  RentalAgreement,
  Unit,
} from '@/domain/types'
import { useApp, useMe } from './AppStore'

const byDueDateDesc = (a: Bill, b: Bill) => b.dueDate.localeCompare(a.dueDate)
const byPostedDesc = (a: Announcement, b: Announcement) => b.postedAt.localeCompare(a.postedAt)
const byConfirmedDesc = (a: Payment, b: Payment) => b.confirmedAt.localeCompare(a.confirmedAt)
const byReportedDesc = (a: MaintenanceRequest, b: MaintenanceRequest) => {
  const last = (r: MaintenanceRequest) => r.events[r.events.length - 1]?.at ?? ''
  return last(b).localeCompare(last(a))
}

export interface TenantRow {
  agreement: RentalAgreement
  tenant: Account
  unit: Unit
  property: Property
}

export interface LandlordScope {
  /** Every property the landlord owns */
  properties: Property[]
  /** Properties inside the current property filter */
  scoped: Property[]
  propertyIds: Set<string>
  units: Unit[]
  tenants: TenantRow[]
  bills: Bill[]
  payments: Payment[]
  requests: MaintenanceRequest[]
  announcements: Announcement[]
  /** Registered tenant accounts not yet linked to a unit */
  unlinked: Account[]
}

export function useLandlordScope(): LandlordScope {
  const { db, selectedPropertyId } = useApp()
  const me = useMe()
  return useMemo(() => {
    const properties = db.properties.filter((p) => p.landlordId === me.id)
    const scoped = selectedPropertyId === 'all' ? properties : properties.filter((p) => p.id === selectedPropertyId)
    const propertyIds = new Set(scoped.map((p) => p.id))
    const unitMap = new Map(db.units.map((u) => [u.id, u]))
    const propMap = new Map(db.properties.map((p) => [p.id, p]))
    const accMap = new Map(db.accounts.map((a) => [a.id, a]))
    const units = db.units.filter((u) => propertyIds.has(u.propertyId))
    const tenants: TenantRow[] = []
    for (const agreement of db.agreements) {
      const unit = unitMap.get(agreement.unitId)
      const tenant = accMap.get(agreement.tenantId)
      const property = unit && propMap.get(unit.propertyId)
      if (unit && tenant && property && propertyIds.has(property.id)) tenants.push({ agreement, tenant, unit, property })
    }
    tenants.sort((a, b) => Number(b.agreement.active) - Number(a.agreement.active) || a.tenant.name.localeCompare(b.tenant.name))
    const unlinked = db.accounts.filter((a) => a.role === 'tenant' && a.active && !activeAgreementOf(db, a.id))
    return {
      properties,
      scoped,
      propertyIds,
      units,
      tenants,
      bills: db.bills.filter((b) => propertyIds.has(b.propertyId)).sort(byDueDateDesc),
      payments: db.payments.filter((p) => propertyIds.has(p.propertyId)).sort(byConfirmedDesc),
      requests: db.requests.filter((r) => propertyIds.has(r.propertyId)).sort(byReportedDesc),
      announcements: db.announcements.filter((a) => propertyIds.has(a.propertyId)).sort(byPostedDesc),
      unlinked,
    }
  }, [db, me.id, selectedPropertyId])
}

export interface TenantScope {
  agreement: RentalAgreement | undefined
  unit: Unit | undefined
  property: Property | undefined
  landlord: Account | undefined
  bills: Bill[]
  payments: Payment[]
  requests: MaintenanceRequest[]
  announcements: Announcement[]
}

export function useTenantScope(): TenantScope {
  const { db, ix } = useApp()
  const me = useMe()
  return useMemo(() => {
    const agreement = activeAgreementOf(db, me.id)
    const unit = agreement && ix.unit(agreement.unitId)
    const property = unit && ix.property(unit.propertyId)
    const landlord = property && ix.account(property.landlordId)
    return {
      agreement,
      unit,
      property,
      landlord,
      bills: db.bills.filter((b) => b.tenantId === me.id).sort(byDueDateDesc),
      payments: db.payments.filter((p) => p.tenantId === me.id).sort(byConfirmedDesc),
      requests: db.requests.filter((r) => r.tenantId === me.id).sort(byReportedDesc),
      announcements: property ? db.announcements.filter((a) => a.propertyId === property.id).sort(byPostedDesc) : [],
    }
  }, [db, ix, me.id])
}

export interface StaffScope {
  requests: MaintenanceRequest[]
}

export function useStaffScope(): StaffScope {
  const { db } = useApp()
  const me = useMe()
  return useMemo(
    () => ({ requests: db.requests.filter((r) => r.assignedStaffId === me.id).sort(byReportedDesc) }),
    [db, me.id],
  )
}

/** Active maintenance staff a landlord may assign work to (BR-08). */
export function useActiveStaff(): Account[] {
  const { db } = useApp()
  return useMemo(() => db.accounts.filter((a) => a.role === 'staff' && a.active), [db])
}

export interface LandlordSummary {
  totalUnits: number
  occupiedUnits: number
  unpaidCount: number
  unpaidAmount: number
  overdueCount: number
  overdueAmount: number
  collectedThisMonth: number
  openRequests: number
  unassignedRequests: number
}

export function summarizeLandlord(scope: LandlordScope, today = todayISO()): LandlordSummary {
  const activeUnits = scope.units.filter((u) => u.active)
  const occupiedIds = new Set(scope.tenants.filter((t) => t.agreement.active).map((t) => t.unit.id))
  let unpaidCount = 0
  let unpaidAmount = 0
  let overdueCount = 0
  let overdueAmount = 0
  for (const bill of scope.bills) {
    const status = billStatus(bill, today)
    if (status === 'Unpaid') {
      unpaidCount++
      unpaidAmount += bill.amountDue
    } else if (status === 'Overdue') {
      overdueCount++
      overdueAmount += bill.amountDue
    }
  }
  const month = monthKey(today)
  const collectedThisMonth = scope.payments
    .filter((p) => monthKey(p.datePaid) === month)
    .reduce((sum, p) => sum + p.amount, 0)
  const open = scope.requests.filter(isOpen)
  return {
    totalUnits: activeUnits.length,
    occupiedUnits: activeUnits.filter((u) => occupiedIds.has(u.id)).length,
    unpaidCount,
    unpaidAmount,
    overdueCount,
    overdueAmount,
    collectedThisMonth,
    openRequests: open.length,
    unassignedRequests: open.filter((r) => !r.assignedStaffId).length,
  }
}

export interface ActivityItem {
  id: string
  at: ISODateTime
  kind: 'payment' | 'bill' | 'request' | 'update' | 'announcement'
  title: string
  detail: string
  to: string
}

/** Newest-first activity feed for the landlord dashboard (FR-08). */
export function useLandlordActivity(limit = 8): ActivityItem[] {
  const { ix } = useApp()
  const scope = useLandlordScope()
  return useMemo(() => {
    const items: ActivityItem[] = []
    const nameOf = (id: string) => ix.account(id)?.name ?? 'Someone'
    const unitOf = (id: string) => ix.unit(id)?.label ?? ''
    for (const p of scope.payments) {
      items.push({
        id: `pay-${p.id}`,
        at: p.confirmedAt,
        kind: 'payment',
        title: `Payment confirmed from ${nameOf(p.tenantId)}`,
        detail: `${ix.bill(p.billId)?.billNo ?? ''} · ${p.receiptNo}`,
        to: `/landlord/receipts/${p.id}`,
      })
    }
    for (const r of scope.requests) {
      for (const e of r.events) {
        if (e.kind === 'submitted') {
          items.push({
            id: `evt-${e.id}`,
            at: e.at,
            kind: 'request',
            title: `${nameOf(r.tenantId)} reported “${r.title}”`,
            detail: `${r.refNo} · ${unitOf(r.unitId)}`,
            to: `/landlord/maintenance/${r.id}`,
          })
        } else if (e.kind === 'status' && e.byId !== r.tenantId) {
          items.push({
            id: `evt-${e.id}`,
            at: e.at,
            kind: 'update',
            title: `${nameOf(e.byId)} marked ${r.refNo} ${e.status}`,
            detail: `${r.title} · ${unitOf(r.unitId)}`,
            to: `/landlord/maintenance/${r.id}`,
          })
        }
      }
    }
    for (const a of scope.announcements) {
      items.push({
        id: `ann-${a.id}`,
        at: a.postedAt,
        kind: 'announcement',
        title: `Notice posted: ${a.title}`,
        detail: ix.property(a.propertyId)?.name ?? '',
        to: '/landlord/announcements',
      })
    }
    return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
  }, [scope, ix, limit])
}

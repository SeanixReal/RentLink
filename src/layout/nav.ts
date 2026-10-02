import { useMemo } from 'react'
import type { LucideIcon } from 'lucide-react'
import { LayoutDashboard, Megaphone, Receipt, ReceiptText, Users, Wrench } from 'lucide-react'
import { billStatus } from '@/domain/billing'
import { todayISO } from '@/domain/dates'
import { isOpen } from '@/domain/maintenance'
import type { Role } from '@/domain/types'
import { useApp } from '@/store/AppStore'

export interface NavItem {
  to: string
  label: string
  /** Short label for the phone tab bar */
  short: string
  icon: LucideIcon
  end?: boolean
  /** Shown in the phone tab bar; others go in the menu sheet */
  primary: boolean
}

export const HOME: Record<Role, string> = {
  admin: '/admin',
  landlord: '/landlord',
  tenant: '/tenant',
  staff: '/staff',
}

export const NAV: Record<Role, NavItem[]> = {
  landlord: [
    { to: '/landlord', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true, primary: true },
    { to: '/landlord/rentals', label: 'Tenants & units', short: 'Tenants', icon: Users, primary: false },
    { to: '/landlord/billing', label: 'Billing & payments', short: 'Billing', icon: ReceiptText, primary: true },
    { to: '/landlord/payments', label: 'Payment history', short: 'Receipts', icon: Receipt, primary: true },
    { to: '/landlord/maintenance', label: 'Maintenance', short: 'Requests', icon: Wrench, primary: true },
    { to: '/landlord/announcements', label: 'Announcements', short: 'Notices', icon: Megaphone, primary: false },
  ],
  tenant: [
    { to: '/tenant', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true, primary: true },
    { to: '/tenant/bills', label: 'My bills', short: 'Bills', icon: ReceiptText, primary: true },
    { to: '/tenant/payments', label: 'Payment history', short: 'Receipts', icon: Receipt, primary: true },
    { to: '/tenant/maintenance', label: 'Maintenance', short: 'Requests', icon: Wrench, primary: true },
    { to: '/tenant/announcements', label: 'Announcements', short: 'Notices', icon: Megaphone, primary: true },
  ],
  staff: [
    { to: '/staff', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true, primary: true },
    { to: '/staff/requests', label: 'Assigned requests', short: 'Requests', icon: Wrench, primary: true },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true, primary: true },
    { to: '/admin/accounts', label: 'Accounts', short: 'Accounts', icon: Users, primary: true },
  ],
}

export interface NavBadge {
  count: number
  /** Spoken after the number, e.g. "4 overdue" */
  label: string
  alert?: boolean
}

const NO_BADGES: Record<string, NavBadge> = {}

/** Small counts beside nav items that point at work waiting for this role. */
export function useNavBadges(): Record<string, NavBadge> {
  const { db, me, selectedPropertyId } = useApp()
  return useMemo<Record<string, NavBadge>>(() => {
    if (!me) return NO_BADGES
    const today = todayISO()
    switch (me.role) {
      case 'landlord': {
        const ids = new Set(
          db.properties
            .filter((p) => p.landlordId === me.id && (selectedPropertyId === 'all' || p.id === selectedPropertyId))
            .map((p) => p.id),
        )
        return {
          '/landlord/billing': {
            count: db.bills.filter((b) => ids.has(b.propertyId) && billStatus(b, today) === 'Overdue').length,
            label: 'overdue',
            alert: true,
          },
          '/landlord/maintenance': {
            count: db.requests.filter((r) => ids.has(r.propertyId) && isOpen(r) && !r.assignedStaffId).length,
            label: 'unassigned',
          },
        }
      }
      case 'tenant':
        return {
          '/tenant/bills': {
            count: db.bills.filter((b) => b.tenantId === me.id && billStatus(b, today) !== 'Paid').length,
            label: 'to pay',
          },
          '/tenant/maintenance': {
            count: db.requests.filter((r) => r.tenantId === me.id && isOpen(r)).length,
            label: 'open',
          },
        }
      case 'staff':
        return {
          '/staff/requests': {
            count: db.requests.filter((r) => r.assignedStaffId === me.id && isOpen(r)).length,
            label: 'open',
          },
        }
      default:
        return NO_BADGES
    }
  }, [db, me, selectedPropertyId])
}

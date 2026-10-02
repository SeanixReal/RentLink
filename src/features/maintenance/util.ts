import type { MaintenanceRequest } from '@/domain/types'

/** One line about where a request stands, for list rows: the newest update in plain words. */
export function latestLine(request: MaintenanceRequest, name: (id: string) => string): string {
  const last = request.events[request.events.length - 1]
  if (!last) return ''
  switch (last.kind) {
    case 'submitted':
      return request.assignedStaffId ? '' : 'Waiting for your landlord to review it.'
    case 'assigned':
    case 'reassigned':
      return `Assigned to ${last.staffId ? name(last.staffId) : 'staff'}.`
    case 'status':
      return `${name(last.byId)}: ${last.note ?? `set to ${last.status}.`}`
    default:
      return `${name(last.byId)}: ${last.note ?? ''}`
  }
}

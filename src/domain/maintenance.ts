/**
 * Maintenance module: requests, assignment, status, repair notes (FR-06, FR-07, FR-12, FR-13, BR-08 to BR-10).
 */
import { activeAgreementOf, canUpdateRequest, ownsProperty } from './access'
import { isValidISODate, nowISO, todayISO } from './dates'
import { allocateId, fail, hasErrors, ok, pad4 } from './common'
import type {
  Account,
  CommandResult,
  DB,
  ISODate,
  MaintenanceRequest,
  RequestEvent,
  RequestStatus,
} from './types'
import { REQUEST_STATUSES } from './types'

export interface RequestInput {
  title: string
  description: string
  dateReported: ISODate
}

function event(db: DB, kind: RequestEvent['kind'], byId: string, extra: Partial<RequestEvent> = {}) {
  const { id, counters } = allocateId(db, 'evt')
  const record: RequestEvent = { id, kind, at: nowISO(), byId, ...extra }
  return { record, counters }
}

/** Tenant reports a concern. It starts as Pending with a reference number (FR-06, SR-05). */
export function submitRequest(db: DB, actor: Account, input: RequestInput): CommandResult<MaintenanceRequest> {
  if (actor.role !== 'tenant') return fail('Only tenants can report maintenance concerns.')
  const agreement = activeAgreementOf(db, actor.id)
  const unit = agreement && db.units.find((u) => u.id === agreement.unitId)
  if (!agreement || !unit)
    return fail('Your account isn’t linked to a unit yet. Ask your landlord to link it, then try again.')

  const errors: Record<string, string> = {}
  if (input.title.trim().length < 3) errors.title = 'Give the problem a short title.'
  else if (input.title.trim().length > 80) errors.title = 'Keep the title under 80 characters.'
  if (input.description.trim().length < 10) errors.description = 'Describe what is wrong so the landlord knows what to expect.'
  if (!isValidISODate(input.dateReported)) errors.dateReported = 'Enter the date you noticed the problem.'
  else if (input.dateReported > todayISO()) errors.dateReported = 'The date can’t be in the future.'
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const { id, counters } = allocateId(db, 'req')
  const serial = counters.request + 1
  const { record, counters: afterEvent } = event({ ...db, counters }, 'submitted', actor.id, { status: 'Pending' })
  const request: MaintenanceRequest = {
    id,
    refNo: `MR-${new Date().getFullYear()}-${pad4(serial)}`,
    tenantId: actor.id,
    unitId: unit.id,
    propertyId: unit.propertyId,
    title: input.title.trim(),
    description: input.description.trim(),
    dateReported: input.dateReported,
    status: 'Pending',
    assignedStaffId: null,
    assignedAt: null,
    events: [record],
  }
  return ok({ ...db, requests: [...db.requests, request], counters: { ...afterEvent, request: serial } }, request)
}

/** Landlord assigns or reassigns a request to an active staff account (FR-12, BR-08). */
export function assignRequest(
  db: DB,
  actor: Account,
  input: { requestId: string; staffId: string },
): CommandResult<MaintenanceRequest> {
  if (actor.role !== 'landlord') return fail('Only landlords can assign maintenance work.')
  const request = db.requests.find((r) => r.id === input.requestId)
  if (!request || !ownsProperty(db, actor, request.propertyId))
    return fail('You can only assign requests in your own properties.')
  if (request.status === 'Resolved') return fail('This request is resolved. Reopen it before assigning someone.')
  const staff = db.accounts.find((a) => a.id === input.staffId)
  if (!staff || staff.role !== 'staff') return fail('Choose a maintenance staff member.', { staffId: 'Choose a staff member.' })
  if (!staff.active) return fail('That staff account is deactivated.', { staffId: 'Choose an active staff member.' })
  if (request.assignedStaffId === staff.id) return fail(`Already assigned to ${staff.name}.`, { staffId: 'Pick someone else.' })

  const kind = request.assignedStaffId ? 'reassigned' : 'assigned'
  const { record, counters } = event(db, kind, actor.id, { staffId: staff.id })
  const updated: MaintenanceRequest = {
    ...request,
    assignedStaffId: staff.id,
    assignedAt: record.at,
    events: [...request.events, record],
  }
  return ok({ ...db, requests: db.requests.map((r) => (r.id === request.id ? updated : r)), counters }, updated)
}

/**
 * Landlord or the currently assigned staff member sets the status (BR-09).
 * Every update keeps who made it and when, and the tenant can see it (BR-10).
 */
export function updateRequestStatus(
  db: DB,
  actor: Account,
  input: { requestId: string; status: RequestStatus; note: string },
): CommandResult<MaintenanceRequest> {
  const request = db.requests.find((r) => r.id === input.requestId)
  if (!request || !canUpdateRequest(db, actor, request)) {
    return fail(
      actor.role === 'staff'
        ? 'This request is no longer assigned to you.'
        : 'You don’t have access to update this request.',
    )
  }
  if (!REQUEST_STATUSES.includes(input.status)) return fail('Choose a status.')
  if (input.status === request.status) return fail(`This request is already ${request.status}.`)
  const note = input.note.trim()
  if (input.status === 'Resolved' && actor.role === 'staff' && note.length < 3)
    return fail('Add a short resolution note.', { note: 'Describe what was done so the tenant knows.' })

  const { record, counters } = event(db, 'status', actor.id, { status: input.status, note: note || undefined })
  const updated: MaintenanceRequest = { ...request, status: input.status, events: [...request.events, record] }
  return ok({ ...db, requests: db.requests.map((r) => (r.id === request.id ? updated : r)), counters }, updated)
}

/** Assigned staff record a repair note (FR-07). */
export function addRepairNote(
  db: DB,
  actor: Account,
  input: { requestId: string; note: string },
): CommandResult<MaintenanceRequest> {
  const request = db.requests.find((r) => r.id === input.requestId)
  if (!request || actor.role !== 'staff' || request.assignedStaffId !== actor.id)
    return fail('This request is no longer assigned to you.')
  const note = input.note.trim()
  if (note.length < 3) return fail('Write a short repair note.', { note: 'Write a short repair note.' })

  const { record, counters } = event(db, 'note', actor.id, { note })
  const updated: MaintenanceRequest = { ...request, events: [...request.events, record] }
  return ok({ ...db, requests: db.requests.map((r) => (r.id === request.id ? updated : r)), counters }, updated)
}

export function isOpen(request: Pick<MaintenanceRequest, 'status'>): boolean {
  return request.status !== 'Resolved'
}

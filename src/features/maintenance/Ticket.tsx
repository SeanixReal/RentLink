import type { ReactNode } from 'react'
import { formatDate, formatDateLong } from '@/domain/dates'
import type { MaintenanceRequest } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { Band, Box, Strip } from '@/ui/Document'
import { RequestStamp } from '@/ui/Stamp'

interface TicketProps {
  request: MaintenanceRequest
  /** Staff need the address and unit details to find the place. */
  showLocation?: boolean
  /** Controls for this role, shown in a tinted region under the ticket. */
  children?: ReactNode
}

/** A maintenance request rendered as a document: reference number, who, where, status. */
export function Ticket({ request, showLocation, children }: TicketProps) {
  const { ix } = useApp()
  const tenant = ix.account(request.tenantId)
  const unit = ix.unit(request.unitId)
  const property = ix.property(request.propertyId)
  const staff = request.assignedStaffId ? ix.account(request.assignedStaffId) : undefined

  return (
    <article className="sheet sheet--doc ticket" aria-label={`Request ${request.refNo}`}>
      <Band serial={request.refNo}>{property?.name} · Maintenance request</Band>
      <div className="ticket__head">
        <h2 className="ticket__title">{request.title}</h2>
        <RequestStamp status={request.status} />
      </div>
      <p className="ticket__desc">{request.description}</p>
      <Strip flush>
        <Box label="Reported by" sub={showLocation ? tenant?.contactNumber : undefined}>
          {tenant?.name}
        </Box>
        <Box label="Unit" sub={showLocation ? unit?.description : property?.name}>
          {unit?.label}
        </Box>
        <Box label="Date reported">{formatDateLong(request.dateReported)}</Box>
        <Box label="Assigned to" sub={request.assignedAt ? `Since ${formatDate(request.assignedAt)}` : undefined}>
          {staff ? staff.name : <span className="mark">Unassigned</span>}
        </Box>
        {showLocation ? (
          <Box label="Address" wide>
            {property?.address}
          </Box>
        ) : null}
      </Strip>
      {children}
    </article>
  )
}

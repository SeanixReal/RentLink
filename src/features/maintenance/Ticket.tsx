import type { ReactNode } from 'react'
import { formatDate, formatDateLong } from '@/domain/dates'
import type { MaintenanceRequest } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { RequestChip } from '@/ui/Chip'
import { Fact, Facts, PaneHead } from '@/ui/Pane'

interface TicketProps {
  request: MaintenanceRequest
  /** Staff need the address and unit details to find the place. */
  showLocation?: boolean
  /** Controls for this role, shown in a recessed region under the ticket. */
  children?: ReactNode
}

/** A maintenance request rendered as a record: reference number, who, where, status. */
export function Ticket({ request, showLocation, children }: TicketProps) {
  const { ix } = useApp()
  const tenant = ix.account(request.tenantId)
  const unit = ix.unit(request.unitId)
  const property = ix.property(request.propertyId)
  const staff = request.assignedStaffId ? ix.account(request.assignedStaffId) : undefined

  return (
    <article className="pane ticket" aria-label={`Request ${request.refNo}`}>
      <PaneHead serial={request.refNo}>{property?.name} · Maintenance request</PaneHead>
      <div className="ticket__head">
        <h2 className="ticket__title">{request.title}</h2>
        <RequestChip status={request.status} />
      </div>
      <p className="ticket__desc">{request.description}</p>
      <Facts>
        <Fact label="Reported by" sub={showLocation ? tenant?.contactNumber : undefined}>
          {tenant?.name}
        </Fact>
        <Fact label="Unit" sub={showLocation ? unit?.description : property?.name}>
          {unit?.label}
        </Fact>
        <Fact label="Date reported">{formatDateLong(request.dateReported)}</Fact>
        <Fact label="Assigned to" sub={request.assignedAt ? `Since ${formatDate(request.assignedAt)}` : undefined}>
          {staff ? staff.name : <span className="mark">Unassigned</span>}
        </Fact>
        {showLocation ? (
          <Fact label="Address" wide>
            {property?.address}
          </Fact>
        ) : null}
      </Facts>
      {children}
    </article>
  )
}

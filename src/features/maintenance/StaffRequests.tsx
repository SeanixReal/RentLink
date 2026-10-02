import { useState } from 'react'
import { Wrench } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { canViewRequest } from '@/domain/access'
import { formatDate, relativeDay, todayISO } from '@/domain/dates'
import { isOpen } from '@/domain/maintenance'
import type { Account } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { useStaffScope } from '@/store/scopes'
import { ActivityLog } from '@/ui/ActivityLog'
import { EmptyState } from '@/ui/EmptyState'
import { PageHeader } from '@/ui/PageHeader'
import { Segmented } from '@/ui/Segmented'
import { Serial } from '@/ui/Serial'
import { RequestStamp } from '@/ui/Stamp'
import { RepairNoteControl, StatusControl } from './RequestControls'
import { Ticket } from './Ticket'

type Filter = 'open' | 'resolved' | 'all'

export function StaffRequestsPage() {
  const { ix } = useApp()
  const scope = useStaffScope()
  const [filter, setFilter] = useState<Filter>('open')
  const today = todayISO()
  const open = scope.requests.filter(isOpen)
  const rows = scope.requests.filter((r) => filter === 'all' || (filter === 'open') === isOpen(r))

  return (
    <>
      <PageHeader
        title="Assigned requests"
        meta="Only requests your landlord assigned to you appear here."
      />
      {scope.requests.length === 0 ? (
        <EmptyState icon={<Wrench size={20} strokeWidth={2} />} title="Nothing is assigned to you">
          When a landlord assigns you a repair, it shows up here with the unit details.
        </EmptyState>
      ) : (
        <section className="stack" aria-label="Assigned requests">
          <div className="toolbar">
            <Segmented<Filter>
              label="Filter requests"
              className="seg--3"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'open', label: 'Open', count: open.length },
                { value: 'resolved', label: 'Resolved', count: scope.requests.length - open.length },
                { value: 'all', label: 'All', count: scope.requests.length },
              ]}
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState icon={<Wrench size={20} strokeWidth={2} />} title="Nothing here">
              {filter === 'open' ? 'You have no open requests. Nice work.' : 'No resolved requests yet.'}
            </EmptyState>
          ) : (
            <ul className="rows" aria-label="Requests">
              {rows.map((r) => (
                <li key={r.id}>
                  <Link className="row-link" to={`/staff/requests/${r.id}`}>
                    <span className="row-link__main">
                      <span className="row-link__title">{r.title}</span>
                      <span className="row-link__sub">
                        {ix.unit(r.unitId)?.label} · {ix.property(r.propertyId)?.name}
                      </span>
                      <span className="row-link__sub">
                        <Serial>{r.refNo}</Serial> · Reported {formatDate(r.dateReported)} ({relativeDay(r.dateReported, today).toLowerCase()})
                      </span>
                    </span>
                    <span className="row-link__aside">
                      <RequestStamp status={r.status} quiet />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  )
}

export function StaffRequestPage() {
  const { requestId } = useParams()
  const { db, ix, me } = useApp()
  const request = requestId ? ix.request(requestId) : undefined
  const back = { to: '/staff/requests', label: 'Assigned requests' }

  if (!request || !canViewRequest(db, me as Account, request)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to my requests' }} what="request" />
  }

  return (
    <>
      <PageHeader back={back} eyebrow="Assigned request" title={request.title} meta={<Serial>{request.refNo}</Serial>} />
      <Ticket request={request} showLocation>
        <div className="ticket__controls">
          <StatusControl request={request} role="staff" />
          <RepairNoteControl request={request} />
        </div>
      </Ticket>
      <section aria-labelledby="log-title">
        <div className="section-head">
          <h2 id="log-title">Activity log</h2>
        </div>
        <ActivityLog request={request} />
      </section>
    </>
  )
}

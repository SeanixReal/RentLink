import { useMemo, useState } from 'react'
import { Search, Wrench } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { canViewRequest } from '@/domain/access'
import { formatDate, relativeDay, todayISO } from '@/domain/dates'
import { isOpen } from '@/domain/maintenance'
import type { Account, MaintenanceRequest } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { useLandlordScope } from '@/store/scopes'
import { ActivityLog } from '@/ui/ActivityLog'
import { Button } from '@/ui/Button'
import { ButtonLink } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { TextField } from '@/ui/Field'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { PageHeader } from '@/ui/PageHeader'
import { Segmented } from '@/ui/Segmented'
import { Serial } from '@/ui/Serial'
import { RequestStamp } from '@/ui/Stamp'
import { AssignControl, StatusControl } from './RequestControls'
import { Ticket } from './Ticket'

type Filter = 'open' | 'unassigned' | 'resolved' | 'all'

export function LandlordMaintenancePage() {
  const { ix } = useApp()
  const scope = useLandlordScope()
  const [filter, setFilter] = useState<Filter>('open')
  const [query, setQuery] = useState('')
  const today = todayISO()

  const counts = useMemo(
    () => ({
      open: scope.requests.filter(isOpen).length,
      unassigned: scope.requests.filter((r) => isOpen(r) && !r.assignedStaffId).length,
      resolved: scope.requests.filter((r) => !isOpen(r)).length,
      all: scope.requests.length,
    }),
    [scope.requests],
  )

  const q = query.trim().toLowerCase()
  const rows = scope.requests.filter((r) => {
    const byFilter =
      filter === 'all' ||
      (filter === 'open' && isOpen(r)) ||
      (filter === 'unassigned' && isOpen(r) && !r.assignedStaffId) ||
      (filter === 'resolved' && !isOpen(r))
    if (!byFilter) return false
    if (q === '') return true
    return (
      r.title.toLowerCase().includes(q) ||
      r.refNo.toLowerCase().includes(q) ||
      (ix.unit(r.unitId)?.label ?? '').toLowerCase().includes(q) ||
      (ix.account(r.tenantId)?.name ?? '').toLowerCase().includes(q)
    )
  })

  const columns: Column<MaintenanceRequest>[] = [
    {
      key: 'request',
      header: 'Request',
      primary: true,
      render: (r) => (
        <>
          <Link className="ledger__primary" to={`/landlord/maintenance/${r.id}`}>
            {r.title}
          </Link>
          <span className="ledger__sub">
            <Serial>{r.refNo}</Serial> · {ix.unit(r.unitId)?.label} · {ix.account(r.tenantId)?.name}
          </span>
        </>
      ),
    },
    {
      key: 'reported',
      header: 'Reported',
      low: true,
      render: (r) => (
        <>
          <span className="ledger__primary">{formatDate(r.dateReported)}</span>
          <span className="ledger__sub">{relativeDay(r.dateReported, today)}</span>
        </>
      ),
    },
    {
      key: 'assigned',
      header: 'Assigned to',
      render: (r) =>
        r.assignedStaffId ? ix.account(r.assignedStaffId)?.name : isOpen(r) ? <span className="mark">Unassigned</span> : <span className="muted">None</span>,
    },
    { key: 'status', header: 'Status', render: (r) => <RequestStamp status={r.status} quiet /> },
    {
      key: 'act',
      header: 'Open',
      actions: true,
      render: (r) => (
        <ButtonLink size="sm" to={`/landlord/maintenance/${r.id}`}>
          {isOpen(r) && !r.assignedStaffId ? 'Assign' : 'Open'}
        </ButtonLink>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Maintenance"
        meta="Tenants report problems here. Assign each one to staff and follow it until it is resolved."
      />
      {scope.requests.length === 0 ? (
        <EmptyState icon={<Wrench size={20} strokeWidth={2} />} title="No maintenance requests yet">
          When a tenant reports a problem it appears here with a reference number, and you can assign it to your
          maintenance staff.
        </EmptyState>
      ) : (
        <section className="stack" aria-label="Maintenance requests">
          <div className="toolbar">
            <Segmented<Filter>
              label="Filter requests"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'open', label: 'Open', count: counts.open },
                { value: 'unassigned', label: 'Unassigned', count: counts.unassigned },
                { value: 'resolved', label: 'Resolved', count: counts.resolved },
                { value: 'all', label: 'All', count: counts.all },
              ]}
            />
            <TextField
              className="toolbar__field toolbar__search"
              label="Search"
              type="search"
              placeholder="Title, unit, tenant or ref no."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={2} />}
              title="No requests match"
              action={
                <Button
                  onClick={() => {
                    setFilter('all')
                    setQuery('')
                  }}
                >
                  Show all requests
                </Button>
              }
            >
              Nothing fits this filter right now.
            </EmptyState>
          ) : (
            <Ledger rows={rows} columns={columns} getKey={(r) => r.id} caption="Maintenance requests" />
          )}
        </section>
      )}
    </>
  )
}

export function LandlordRequestPage() {
  const { requestId } = useParams()
  const { db, ix, me } = useApp()
  const request = requestId ? ix.request(requestId) : undefined
  const back = { to: '/landlord/maintenance', label: 'Maintenance' }

  if (!request || !canViewRequest(db, me as Account, request)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to maintenance' }} what="request" />
  }

  return (
    <>
      <PageHeader back={back} eyebrow="Maintenance request" title={request.title} meta={<Serial>{request.refNo}</Serial>} />
      <Ticket request={request}>
        <div className="ticket__controls">
          <AssignControl request={request} />
          <StatusControl request={request} role="landlord" />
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

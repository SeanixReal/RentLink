import { Wrench } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate, relativeDay, todayISO } from '@/domain/dates'
import { isOpen } from '@/domain/maintenance'
import { useApp, useMe } from '@/store/AppStore'
import { useStaffScope } from '@/store/scopes'
import { EmptyState } from '@/ui/EmptyState'
import { PageHeader } from '@/ui/PageHeader'
import { Serial } from '@/ui/Serial'
import { RequestStamp } from '@/ui/Stamp'

export function StaffDashboard() {
  const { ix } = useApp()
  const me = useMe()
  const scope = useStaffScope()
  const today = todayISO()
  const pending = scope.requests.filter((r) => r.status === 'Pending').length
  const progress = scope.requests.filter((r) => r.status === 'In Progress').length
  const resolved = scope.requests.filter((r) => r.status === 'Resolved').length
  const open = scope.requests.filter(isOpen).slice(0, 6)

  return (
    <>
      <PageHeader
        title={`Hello, ${me.name.split(' ')[0]}`}
        meta="Only requests your landlord assigned to you appear here."
      />

      {/* The three statuses, counted: one line, so the work queue below starts in the first screen */}
      <ul className="tally" aria-label="Your assigned requests by status">
        <li>
          <span className="tally__n">{pending}</span>
          <RequestStamp status="Pending" />
        </li>
        <li>
          <span className="tally__n">{progress}</span>
          <RequestStamp status="In Progress" />
        </li>
        <li>
          <span className="tally__n">{resolved}</span>
          <RequestStamp status="Resolved" />
        </li>
      </ul>

      <section aria-labelledby="queue-title">
        <div className="section-head">
          <h2 id="queue-title">Needs your attention</h2>
          <Link to="/staff/requests">All assigned requests</Link>
        </div>
        {open.length === 0 ? (
          <EmptyState flush icon={<Wrench size={20} strokeWidth={2} />} title="Nothing waiting">
            You have no open requests. When a landlord assigns you a repair, it appears here with the unit details.
          </EmptyState>
        ) : (
          <ul className="rows">
            {open.map((r) => (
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
                    <RequestStamp status={r.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

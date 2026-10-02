import { useMemo } from 'react'
import { Building, Plus, Wrench } from 'lucide-react'
import { Link } from 'react-router'
import { billStatus, dueNote } from '@/domain/billing'
import { formatDate, monthKey, periodLabel, relativeDay, todayISO } from '@/domain/dates'
import { isOpen } from '@/domain/maintenance'
import type { Bill, MaintenanceRequest } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { summarizeLandlord, useLandlordActivity, useLandlordScope } from '@/store/scopes'
import { ButtonLink } from '@/ui/Button'
import { Band, Leader } from '@/ui/Document'
import { EmptyState } from '@/ui/EmptyState'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { Money } from '@/ui/Money'
import { PageHeader } from '@/ui/PageHeader'
import { Serial } from '@/ui/Serial'
import { serialize } from '@/ui/serialize'
import { BillStamp, RequestStamp } from '@/ui/Stamp'

const BILLS_SHOWN = 6

export function LandlordDashboard() {
  const { ix, selectedPropertyId } = useApp()
  const scope = useLandlordScope()
  const activity = useLandlordActivity(8)
  const today = todayISO()
  const summary = useMemo(() => summarizeLandlord(scope, today), [scope, today])
  const month = periodLabel(monthKey(today))
  const scopeName = selectedPropertyId === 'all' || !scope.scoped[0] ? 'All properties' : scope.scoped[0].name
  const outstanding = summary.unpaidAmount + summary.overdueAmount
  const outstandingBills = summary.unpaidCount + summary.overdueCount
  const collectedCount = scope.payments.filter((p) => monthKey(p.datePaid) === monthKey(today)).length

  const waiting = useMemo(
    () =>
      scope.bills
        .filter((b) => billStatus(b, today) !== 'Paid')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [scope.bills, today],
  )
  const toConfirm = waiting.slice(0, BILLS_SHOWN)
  const openRequests = useMemo(() => scope.requests.filter(isOpen).slice(0, 5), [scope.requests])
  const bills = (n: number) => `${n} ${n === 1 ? 'bill' : 'bills'}`

  if (scope.properties.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Statement of account" title="Welcome to RentLink" />
        <EmptyState
          icon={<Building size={20} strokeWidth={2} />}
          title="Add your first property"
          steps={[
            'Add a property: an apartment building, dormitory or boarding house.',
            'Add its units and the monthly rent for each.',
            'Add your tenants, then generate their first bills.',
          ]}
          action={
            <ButtonLink variant="primary" to="/landlord/rentals?tab=properties">
              Add a property
            </ButtonLink>
          }
        >
          Everything in RentLink hangs off a property, so start there.
        </EmptyState>
      </>
    )
  }

  const billColumns: Column<Bill>[] = [
    {
      key: 'tenant',
      header: 'Tenant',
      primary: true,
      render: (b) => (
        <>
          <Link className="ledger__primary" to={`/landlord/billing/${b.id}`}>
            {ix.account(b.tenantId)?.name}
          </Link>
          <span className="ledger__sub">{ix.unit(b.unitId)?.label}</span>
        </>
      ),
    },
    {
      key: 'due',
      header: 'Due',
      render: (b) => (
        <>
          <span className="ledger__primary">{formatDate(b.dueDate)}</span>
          <span className="ledger__sub">{dueNote(b, today)}</span>
        </>
      ),
    },
    { key: 'amount', header: 'Amount', numeric: true, render: (b) => <Money value={b.amountDue} /> },
    { key: 'status', header: 'Status', render: (b) => <BillStamp status={billStatus(b, today)} /> },
    {
      key: 'act',
      header: 'Action',
      actions: true,
      render: (b) => (
        <ButtonLink size="sm" to={`/landlord/billing/${b.id}`}>
          Record payment
        </ButtonLink>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Statement of account"
        title={scopeName}
        meta={`${month} · ${summary.occupiedUnits} of ${summary.totalUnits} units occupied`}
        actions={
          <>
            <ButtonLink to="/landlord/rentals/tenants/new">Add tenant</ButtonLink>
            <ButtonLink variant="primary" to="/landlord/billing/new" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />}>
              Generate bill
            </ButtonLink>
          </>
        }
      />

      <section className="sheet sheet--doc summary" aria-labelledby="summary-title">
        <Band>
          <span id="summary-title">Summary of account · {month}</span>
        </Band>
        <div className="summary__body">
          {/* This column foots: unpaid plus overdue, a double rule, then the total. */}
          <div className="summary__group">
            <h2 className="summary__title">Owed by tenants</h2>
            <Leader label="Unpaid, not yet due" sub={bills(summary.unpaidCount)}>
              <Money value={summary.unpaidAmount} />
            </Leader>
            <Leader label="Overdue" sub={bills(summary.overdueCount)}>
              <span className={summary.overdueCount > 0 ? 'is-overdue' : undefined}>
                <Money value={summary.overdueAmount} />
              </span>
            </Leader>
            <Leader total label="Amount outstanding" sub={outstandingBills === 0 ? 'Everything billed has been paid' : bills(outstandingBills)}>
              <Money value={outstanding} display />
            </Leader>
            {summary.overdueCount > 0 ? (
              <Link className="summary__link" to="/landlord/billing">
                <span className="mark">{summary.overdueCount} overdue</span>, review bills
              </Link>
            ) : null}
          </div>

          <div className="summary__group">
            <h2 className="summary__title">This month</h2>
            <Leader label="Collected" sub={`${collectedCount} ${collectedCount === 1 ? 'payment' : 'payments'} confirmed`}>
              <Money value={summary.collectedThisMonth} />
            </Leader>
            <Leader label="Units occupied">
              <span className="num">
                {summary.occupiedUnits} of {summary.totalUnits}
              </span>
            </Leader>
            <Leader label="Open maintenance requests" sub={summary.unassignedRequests > 0 ? `${summary.unassignedRequests} not yet assigned` : undefined}>
              <span className="num">{summary.openRequests}</span>
            </Leader>
          </div>
        </div>
      </section>

      <section aria-labelledby="confirm-title">
        <div className="section-head">
          <h2 id="confirm-title">Bills waiting for payment</h2>
          <Link to="/landlord/billing">
            {waiting.length > BILLS_SHOWN ? `Showing ${BILLS_SHOWN} of ${waiting.length}. View all bills` : 'View all bills'}
          </Link>
        </div>
        {toConfirm.length === 0 ? (
          <EmptyState flush icon={<Plus size={20} strokeWidth={2} />} title="Nothing waiting">
            Every bill you issued is paid. Generate next month’s bills when you are ready.
          </EmptyState>
        ) : (
          <Ledger rows={toConfirm} columns={billColumns} getKey={(b) => b.id} caption="Bills waiting for payment" />
        )}
      </section>

      <div className="two-up">
        <section aria-labelledby="req-title">
          <div className="section-head">
            <h2 id="req-title">Open maintenance requests</h2>
            <Link to="/landlord/maintenance">View all</Link>
          </div>
          {openRequests.length === 0 ? (
            <EmptyState flush icon={<Wrench size={20} strokeWidth={2} />} title="No open requests">
              When a tenant reports a problem it shows up here.
            </EmptyState>
          ) : (
            <ul className="rows">
              {openRequests.map((r: MaintenanceRequest) => (
                <li key={r.id}>
                  <Link className="row-link" to={`/landlord/maintenance/${r.id}`}>
                    <span className="row-link__main">
                      <span className="row-link__title">{r.title}</span>
                      <span className="row-link__sub">
                        <Serial>{r.refNo}</Serial> · {ix.unit(r.unitId)?.label} · reported {relativeDay(r.dateReported, today).toLowerCase()}
                      </span>
                      <span className="row-link__sub">
                        {r.assignedStaffId ? `Assigned to ${ix.account(r.assignedStaffId)?.name}` : <span className="mark">Unassigned</span>}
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

        <section aria-labelledby="activity-title">
          <div className="section-head">
            <h2 id="activity-title">Recent activity</h2>
          </div>
          {activity.length === 0 ? (
            <EmptyState flush icon={<Plus size={20} strokeWidth={2} />} title="No activity yet">
              Confirmed payments, new requests and notices appear here.
            </EmptyState>
          ) : (
            <ul className="rows">
              {activity.map((a) => (
                <li key={a.id}>
                  <Link className="row-link" to={a.to}>
                    <span className="row-link__main">
                      <span className="row-link__title">{serialize(a.title)}</span>
                      <span className="row-link__sub">{serialize(a.detail)}</span>
                    </span>
                    <span className="row-link__aside muted" style={{ fontSize: 'var(--fs-meta)' }}>
                      {relativeDay(a.at, today)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

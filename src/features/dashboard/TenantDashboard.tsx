import { useMemo } from 'react'
import { Megaphone, Plus, Receipt, Wrench } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate, relativeDay, todayISO } from '@/domain/dates'
import { formatPeso } from '@/domain/money'
import { isOpen } from '@/domain/maintenance'
import { HowToPayStub } from '@/features/billing/TenantBills'
import { Statement } from '@/features/billing/Statement'
import { latestLine } from '@/features/maintenance/util'
import { useApp, useMe } from '@/store/AppStore'
import { useTenantScope } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { ButtonLink } from '@/ui/Button'
import { Band } from '@/ui/Document'
import { EmptyState } from '@/ui/EmptyState'
import { PageHeader } from '@/ui/PageHeader'
import { Serial } from '@/ui/Serial'
import { RequestStamp } from '@/ui/Stamp'

export function TenantDashboard() {
  const { ix } = useApp()
  const me = useMe()
  const scope = useTenantScope()
  const today = todayISO()
  const name = (id: string) => ix.account(id)?.name ?? 'Someone'

  const open = useMemo(
    () => scope.bills.filter((b) => !b.paymentId).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [scope.bills],
  )
  const next = open[0]
  const balance = open.reduce((sum, b) => sum + b.amountDue, 0)
  const lastPayment = scope.payments[0]
  const openRequests = scope.requests.filter(isOpen).slice(0, 3)
  const notices = scope.announcements.slice(0, 3)
  const nextProperty = next && ix.property(next.propertyId)
  const nextUnit = next && ix.unit(next.unitId)

  const reportButton = (
    <ButtonLink variant="primary" to="/tenant/maintenance/new" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />}>
      Report a concern
    </ButtonLink>
  )

  if (!scope.unit) {
    return (
      <>
        <PageHeader eyebrow="Your statement" title={`Hello, ${me.name.split(' ')[0]}`} />
        <Banner tone="warn" title="Your account isn’t linked to a unit yet">
          You can sign in, but bills, receipts and maintenance requests appear once your landlord links your account to
          your unit. Share the email address you registered with ({me.email}) so they can find you.
        </Banner>
        {scope.payments.length > 0 ? (
          <p>
            You still have <Link to="/tenant/payments">receipts from earlier rentals</Link>.
          </p>
        ) : null}
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Your statement"
        title={scope.unit.label}
        meta={`${scope.property?.name} · landlord ${scope.landlord?.name ?? ''}`}
        actions={reportButton}
      />

      <div className="tenant-grid">
        <div className="stack">
          {next && nextProperty && nextUnit ? (
            <>
              <Statement
                compact
                bill={next}
                tenant={me}
                unit={nextUnit}
                property={nextProperty}
                stackedUnder={open.length - 1}
                tearLabel="How to pay"
                stub={<HowToPayStub landlord={scope.landlord} />}
              />
              <p className="muted">
                {open.length > 1 ? (
                  <>
                    Total balance {formatPeso(balance)} across {open.length} bills.{' '}
                  </>
                ) : null}
                <Link to="/tenant/bills">{open.length > 1 ? 'See all bills' : 'See all bills and past statements'}</Link>
              </p>
            </>
          ) : (
            <section className="sheet sheet--doc" aria-label="Your statement">
              <Band>Your statement</Band>
              <div className="sheet__body">
                <p className="statement__name">You’re all paid up</p>
                <p className="muted">
                  No bills are waiting.
                  {lastPayment ? ` Your last payment was confirmed on ${formatDate(lastPayment.datePaid)}.` : ''}
                </p>
                {lastPayment ? (
                  <ButtonLink to={`/tenant/receipts/${lastPayment.id}`} icon={<Receipt size={16} aria-hidden="true" />}>
                    Open last receipt
                  </ButtonLink>
                ) : null}
              </div>
            </section>
          )}

          <section aria-labelledby="pay-title">
            <div className="section-head">
              <h2 id="pay-title">Recent payments</h2>
              <Link to="/tenant/payments">Payment history</Link>
            </div>
            {scope.payments.length === 0 ? (
              <EmptyState flush icon={<Receipt size={20} strokeWidth={2} />} title="No confirmed payments yet">
                When your landlord confirms a payment, its receipt appears here.
              </EmptyState>
            ) : (
              <ul className="rows">
                {scope.payments.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <Link className="row-link" to={`/tenant/receipts/${p.id}`}>
                      <span className="row-link__main">
                        <span className="row-link__title">{formatPeso(p.amount)}</span>
                        <span className="row-link__sub">
                          {formatDate(p.datePaid)} · {p.method}
                        </span>
                      </span>
                      <span className="row-link__aside">
                        <Serial>{p.receiptNo}</Serial>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="stack">
          <section aria-labelledby="req-title">
            <div className="section-head">
              <h2 id="req-title">Your requests</h2>
              <Link to="/tenant/maintenance">View all</Link>
            </div>
            {openRequests.length === 0 ? (
              <EmptyState flush icon={<Wrench size={20} strokeWidth={2} />} title="Nothing open">
                Something broken? Report it and follow the progress here.
              </EmptyState>
            ) : (
              <ul className="rows">
                {openRequests.map((r) => (
                  <li key={r.id}>
                    <Link className="row-link" to={`/tenant/maintenance/${r.id}`}>
                      <span className="row-link__main">
                        <span className="row-link__title">{r.title}</span>
                        <span className="row-link__sub">
                          <Serial>{r.refNo}</Serial> · {relativeDay(r.dateReported, today).toLowerCase()}
                        </span>
                        {latestLine(r, name) ? <span className="row-link__sub">{latestLine(r, name)}</span> : null}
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

          <section aria-labelledby="notice-title">
            <div className="section-head">
              <h2 id="notice-title">Latest announcements</h2>
              <Link to="/tenant/announcements">View all</Link>
            </div>
            {notices.length === 0 ? (
              <EmptyState flush icon={<Megaphone size={20} strokeWidth={2} />} title="No notices yet">
                Notices from your landlord show up here.
              </EmptyState>
            ) : (
              <ul className="rows">
                {notices.map((a) => (
                  <li key={a.id}>
                    <Link className="row-link" to="/tenant/announcements">
                      <span className="row-link__main">
                        <span className="row-link__title">{a.title}</span>
                        <span className="row-link__sub">{a.body}</span>
                      </span>
                      <span className="row-link__aside muted" style={{ fontSize: 'var(--fs-meta)' }}>
                        {formatDate(a.postedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  )
}

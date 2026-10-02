import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, Wrench } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { canViewRequest } from '@/domain/access'
import { formatDate, todayISO } from '@/domain/dates'
import type { Account } from '@/domain/types'
import { RecordNotAvailable } from '@/layout/ErrorPages'
import { useApp } from '@/store/AppStore'
import { useTenantScope } from '@/store/scopes'
import { ActivityLog } from '@/ui/ActivityLog'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { TextAreaField, TextField } from '@/ui/Field'
import { PageHeader } from '@/ui/PageHeader'
import { Serial } from '@/ui/Serial'
import { RequestStamp } from '@/ui/Stamp'
import { useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'
import { Ticket } from './Ticket'
import { latestLine } from './util'

export function TenantMaintenancePage() {
  const { ix } = useApp()
  const scope = useTenantScope()
  const name = (id: string) => ix.account(id)?.name ?? 'Someone'

  return (
    <>
      <PageHeader
        title="Maintenance"
        meta="Report a problem in your unit and follow it until it is fixed."
        actions={
          <ButtonLink variant="primary" to="/tenant/maintenance/new" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />}>
            Report a concern
          </ButtonLink>
        }
      />
      {scope.requests.length === 0 ? (
        <EmptyState
          icon={<Wrench size={20} strokeWidth={2} />}
          title="You haven’t reported anything"
          action={
            <ButtonLink variant="primary" to="/tenant/maintenance/new">
              Report a concern
            </ButtonLink>
          }
        >
          Something broken or leaking? Tell your landlord here. Each report gets a reference number, and you can follow
          its status.
        </EmptyState>
      ) : (
        <ul className="rows" aria-label="Your maintenance requests">
          {scope.requests.map((r) => (
            <li key={r.id}>
              <Link className="row-link" to={`/tenant/maintenance/${r.id}`}>
                <span className="row-link__main">
                  <span className="row-link__title">{r.title}</span>
                  <span className="row-link__sub">
                    <Serial>{r.refNo}</Serial> · Reported {formatDate(r.dateReported)}
                  </span>
                  {latestLine(r, name) ? <span className="row-link__sub">{latestLine(r, name)}</span> : null}
                </span>
                <span className="row-link__aside">
                  <RequestStamp status={r.status} quiet />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** Report a concern: title, description, date. Three screens from the dashboard to a submitted request (NFR-03). */
export function NewRequestPage() {
  const { actions } = useApp()
  const scope = useTenantScope()
  const toast = useToast()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dateReported, setDateReported] = useState(todayISO())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  useFocusFirstInvalid(errors, formRef)

  const back = { to: '/tenant/maintenance', label: 'Maintenance' }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    setLoading(true)
    const result = await actions.submitRequest({ title, description, dateReported })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    toast.push({
      title: `Request ${result.data.refNo} submitted`,
      body: 'It shows as Pending until your landlord reviews it. Check back here for updates.',
    })
    navigate(`/tenant/maintenance/${result.data.id}`)
  }

  return (
    <>
      <PageHeader back={back} eyebrow="New request" title="Report a concern" meta="Tell your landlord what is wrong. It takes less than a minute." />
      {!scope.unit ? (
        <Banner tone="warn" title="Your account isn’t linked to a unit yet">
          Ask your landlord to link your account to your unit. Then you can report problems here.
        </Banner>
      ) : (
        <form ref={formRef} className="sheet form-sheet form-sheet--narrow" onSubmit={onSubmit} noValidate aria-label="Report a concern">
          <div className="form-section">
            {formError ? <Banner tone="error">{formError}</Banner> : null}
            <p className="muted">
              For {scope.unit.label}, {scope.property?.name}.
            </p>
            <TextField
              label="What’s the problem?"
              placeholder="For example, kitchen faucet is leaking"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              maxLength={80}
            />
            <TextAreaField
              label="Details"
              hint="Where it is, when it started, and anything that makes it worse."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              rows={5}
            />
            <TextField
              label="When did you notice it?"
              type="date"
              max={todayISO()}
              value={dateReported}
              onChange={(e) => setDateReported(e.target.value)}
              error={errors.dateReported}
            />
            <div className="form-actions">
              <Button type="submit" variant="primary" loading={loading}>
                Submit request
              </Button>
              <ButtonLink to={back.to}>Cancel</ButtonLink>
            </div>
          </div>
        </form>
      )}
    </>
  )
}

export function TenantRequestPage() {
  const { requestId } = useParams()
  const { db, ix, me } = useApp()
  const request = requestId ? ix.request(requestId) : undefined
  const back = { to: '/tenant/maintenance', label: 'Maintenance' }

  if (!request || !canViewRequest(db, me as Account, request)) {
    return <RecordNotAvailable back={{ to: back.to, label: 'Back to maintenance' }} what="request" />
  }

  return (
    <>
      <PageHeader back={back} eyebrow="Your request" title={request.title} meta={<Serial>{request.refNo}</Serial>} />
      {request.status === 'Pending' && !request.assignedStaffId ? (
        <Banner tone="info" title="Waiting for your landlord to review it">
          Your request was received. Updates will appear in the log below.
        </Banner>
      ) : null}
      <Ticket request={request} />
      <section aria-labelledby="log-title">
        <div className="section-head">
          <h2 id="log-title">Progress</h2>
        </div>
        <ActivityLog request={request} />
      </section>
    </>
  )
}

import { useState } from 'react'
import type { FormEvent } from 'react'
import { REQUEST_STATUSES } from '@/domain/types'
import type { MaintenanceRequest, RequestStatus } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { useActiveStaff } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { SelectField, TextAreaField } from '@/ui/Field'
import { Segmented } from '@/ui/Segmented'
import { useToast } from '@/ui/Toast'

/** Landlord: assign or reassign to an active staff account (FR-12, BR-08). */
export function AssignControl({ request }: { request: MaintenanceRequest }) {
  const { actions, ix } = useApp()
  const toast = useToast()
  const staff = useActiveStaff()
  const [staffId, setStaffId] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const current = request.assignedStaffId ? ix.account(request.assignedStaffId) : undefined
  const resolved = request.status === 'Resolved'

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(undefined)
    if (!staffId) {
      setError('Choose a staff member.')
      return
    }
    setLoading(true)
    const result = await actions.assignRequest(request.id, staffId)
    setLoading(false)
    if (!result.ok) {
      setError(result.errors?.staffId ?? result.message)
      return
    }
    const name = ix.account(staffId)?.name
    toast.push({
      title: current ? `Reassigned to ${name}` : `Assigned to ${name}`,
      body: current ? `${current.name} can no longer open this request.` : 'They can now see the request and its unit details.',
    })
    setStaffId('')
  }

  return (
    <form className="ticket__section" onSubmit={onSubmit} noValidate aria-label="Assign maintenance staff">
      <div>
        <h3 className="stub__title">{current ? 'Reassign' : 'Assign to maintenance staff'}</h3>
        <p className="muted">
          {current
            ? `Currently assigned to ${current.name}. Reassigning removes their access to this request.`
            : 'Only active maintenance staff can be assigned. They see this request and its unit details.'}
        </p>
      </div>
      {resolved ? (
        <Banner tone="info">This request is resolved. Set it back to In Progress or Pending to assign someone.</Banner>
      ) : (
        <div className="inline-controls">
          <SelectField
            className="inline-controls__field"
            label="Staff member"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            placeholder="Choose staff"
            options={staff.map((s) => ({ value: s.id, label: s.id === request.assignedStaffId ? `${s.name} (assigned)` : s.name, disabled: s.id === request.assignedStaffId }))}
            error={error}
          />
          <Button type="submit" variant="primary" loading={loading}>
            {current ? 'Reassign' : 'Assign'}
          </Button>
        </div>
      )}
    </form>
  )
}

/** Landlord or assigned staff: set Pending, In Progress or Resolved with an optional note (FR-07, BR-09). */
export function StatusControl({ request, role }: { request: MaintenanceRequest; role: 'landlord' | 'staff' }) {
  const { actions } = useApp()
  const toast = useToast()
  // The picked status is derived from the request until the user picks another one.
  const [picked, setPicked] = useState<RequestStatus | null>(null)
  const status = picked ?? request.status
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)

  const needsNote = role === 'staff' && status === 'Resolved'

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(undefined)
    setLoading(true)
    const result = await actions.updateRequestStatus(request.id, status, note)
    setLoading(false)
    if (!result.ok) {
      setError(result.errors?.note ?? result.message)
      return
    }
    toast.push({
      title: `${request.refNo} is now ${status}`,
      body: 'The tenant can see this update on their request.',
    })
    setPicked(null)
    setNote('')
  }

  return (
    <form className="ticket__section" onSubmit={onSubmit} noValidate aria-label="Update status">
      <div>
        <h3 className="stub__title">Update status</h3>
        <p className="muted">The tenant sees every update, who made it and when.</p>
      </div>
      <Segmented<RequestStatus>
        label="Request status"
        className="seg--3"
        value={status}
        onChange={setPicked}
        options={REQUEST_STATUSES.map((s) => ({ value: s, label: s }))}
      />
      <TextAreaField
        label={needsNote ? 'Resolution note' : 'Note'}
        optional={!needsNote}
        hint={needsNote ? 'Say what was done so the tenant knows the problem is fixed.' : 'Shown to the tenant with this update.'}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        error={error}
      />
      <div>
        <Button type="submit" variant="primary" loading={loading} disabled={status === request.status}>
          Update status
        </Button>
      </div>
    </form>
  )
}

/** Assigned staff: record repair notes (FR-07). */
export function RepairNoteControl({ request }: { request: MaintenanceRequest }) {
  const { actions } = useApp()
  const toast = useToast()
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(undefined)
    setLoading(true)
    const result = await actions.addRepairNote(request.id, note)
    setLoading(false)
    if (!result.ok) {
      setError(result.errors?.note ?? result.message)
      return
    }
    toast.push({ title: 'Repair note saved', body: 'It appears in the activity log below.' })
    setNote('')
  }

  return (
    <form className="ticket__section" onSubmit={onSubmit} noValidate aria-label="Add a repair note">
      <div>
        <h3 className="stub__title">Repair note</h3>
        <p className="muted">Record what you checked, replaced or are waiting for.</p>
      </div>
      <TextAreaField
        label="Note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        placeholder="For example, replaced the washer and tested for leaks"
        error={error}
      />
      <div>
        <Button type="submit" loading={loading}>
          Save note
        </Button>
      </div>
    </form>
  )
}

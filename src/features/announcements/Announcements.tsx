import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Megaphone } from 'lucide-react'
import { tenantsOfProperty } from '@/domain/access'
import { formatDateTime } from '@/domain/dates'
import type { Announcement } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { useLandlordScope, useTenantScope } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { Band } from '@/ui/Document'
import { EmptyState } from '@/ui/EmptyState'
import { SelectField, TextAreaField, TextField } from '@/ui/Field'
import { PageHeader } from '@/ui/PageHeader'
import { useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'

/** A posted notice, rendered as a notice sheet. Read-only. */
export function NoticeCard({ announcement }: { announcement: Announcement }) {
  const { ix } = useApp()
  const property = ix.property(announcement.propertyId)
  return (
    <article className="sheet sheet--doc notice" aria-label={announcement.title}>
      <Band>
        <span>Notice</span>
        <span className="notice__band-meta"> · {property?.name}</span>
      </Band>
      <div className="notice__body">
        <h2 className="notice__title">{announcement.title}</h2>
        <p className="notice__text">{announcement.body}</p>
        <p className="muted notice__posted">
          Posted <time dateTime={announcement.postedAt}>{formatDateTime(announcement.postedAt)}</time> by{' '}
          {ix.account(announcement.landlordId)?.name}
        </p>
      </div>
    </article>
  )
}

export function LandlordAnnouncementsPage() {
  const { db, actions } = useApp()
  const scope = useLandlordScope()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const [propertyId, setPropertyId] = useState(scope.scoped[0]?.id ?? scope.properties[0]?.id ?? '')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  useFocusFirstInvalid(errors, formRef)

  const audience = propertyId ? tenantsOfProperty(db, propertyId).length : 0

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    setLoading(true)
    const result = await actions.postAnnouncement({ propertyId, title, body })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    toast.push({
      title: 'Notice posted',
      body: `Tenants of ${db.properties.find((p) => p.id === propertyId)?.name ?? 'the property'} see it on their dashboard.`,
    })
    setTitle('')
    setBody('')
  }

  if (scope.properties.length === 0) {
    return (
      <>
        <PageHeader title="Announcements" />
        <EmptyState
          icon={<Megaphone size={20} strokeWidth={2} />}
          title="Add a property to post notices"
          action={
            <ButtonLink variant="primary" to="/landlord/rentals?tab=properties">
              Add a property
            </ButtonLink>
          }
        >
          A notice goes to every tenant linked to one of your properties.
        </EmptyState>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Announcements"
        meta="Post a notice for every tenant of a property. Tenants read it on their dashboard."
      />

      <form ref={formRef} className="sheet form-sheet" onSubmit={onSubmit} noValidate aria-label="Post a notice">
        <div className="form-section">
          <h2 className="stub__title">Post a notice</h2>
          {formError ? <Banner tone="error">{formError}</Banner> : null}
          <div className="form-grid">
            <SelectField
              label="Property"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              options={scope.properties.map((p) => ({ value: p.id, label: p.name }))}
              hint={`${audience} ${audience === 1 ? 'tenant' : 'tenants'} will see this.`}
              error={errors.propertyId}
            />
            <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} error={errors.title} />
            <TextAreaField
              className="span-2"
              label="Message"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              maxLength={1000}
              hint="RentLink shows the notice in the app. It doesn’t send text messages or emails."
              error={errors.body}
            />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={loading}>
              Post notice
            </Button>
          </div>
        </div>
      </form>

      <section aria-labelledby="posted-title" className="stack">
        <div className="section-head">
          <h2 id="posted-title">Posted notices</h2>
        </div>
        {scope.announcements.length === 0 ? (
          <EmptyState flush icon={<Megaphone size={20} strokeWidth={2} />} title="Nothing posted yet">
            Notices you post appear here with the date, newest first.
          </EmptyState>
        ) : (
          <div className="notice-list">
            {scope.announcements.map((a) => (
              <NoticeCard key={a.id} announcement={a} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}

export function TenantAnnouncementsPage() {
  const scope = useTenantScope()
  return (
    <>
      <PageHeader
        title="Announcements"
        meta={scope.property ? `Notices for ${scope.property.name}.` : 'Notices from your landlord appear here.'}
      />
      {!scope.property ? (
        <Banner tone="warn" title="Your account isn’t linked to a unit yet">
          Notices are shown to tenants of a property. Ask your landlord to link your account.
        </Banner>
      ) : scope.announcements.length === 0 ? (
        <EmptyState icon={<Megaphone size={20} strokeWidth={2} />} title="No notices yet">
          When your landlord posts a notice for {scope.property.name}, it shows up here with the date.
        </EmptyState>
      ) : (
        <div className="notice-list">
          {scope.announcements.map((a) => (
            <NoticeCard key={a.id} announcement={a} />
          ))}
        </div>
      )}
    </>
  )
}

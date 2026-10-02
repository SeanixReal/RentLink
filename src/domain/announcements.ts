/** Announcements module: landlords post, linked tenants read (FR-09, SR-06, BR-11). */
import { ownsProperty } from './access'
import { nowISO } from './dates'
import { allocateId, fail, hasErrors, ok } from './common'
import type { Account, Announcement, CommandResult, DB } from './types'

export interface AnnouncementInput {
  propertyId: string
  title: string
  body: string
}

export function postAnnouncement(db: DB, actor: Account, input: AnnouncementInput): CommandResult<Announcement> {
  if (actor.role !== 'landlord') return fail('Only landlords can post announcements.')
  const errors: Record<string, string> = {}
  if (!ownsProperty(db, actor, input.propertyId)) errors.propertyId = 'Choose one of your properties.'
  if (input.title.trim().length < 3) errors.title = 'Give the notice a short title.'
  else if (input.title.trim().length > 80) errors.title = 'Keep the title under 80 characters.'
  if (input.body.trim().length < 5) errors.body = 'Write the notice for your tenants.'
  else if (input.body.trim().length > 1000) errors.body = 'Keep the notice under 1,000 characters.'
  if (hasErrors(errors)) return fail('Check the highlighted fields.', errors)

  const { id, counters } = allocateId(db, 'ann')
  const announcement: Announcement = {
    id,
    propertyId: input.propertyId,
    landlordId: actor.id,
    title: input.title.trim(),
    body: input.body.trim(),
    postedAt: nowISO(),
  }
  return ok({ ...db, announcements: [...db.announcements, announcement], counters }, announcement)
}

import { Check } from 'lucide-react'
import { formatDate, formatTime } from '@/domain/dates'
import type { MaintenanceRequest, RequestEvent } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { RequestChip } from './Chip'
import { cx } from './cx'

/**
 * The request's logbook: every submission, assignment, status change and repair
 * note with who did it and when (BR-10). Newest first. Visible to the tenant.
 */
export function ActivityLog({ request }: { request: MaintenanceRequest }) {
  const { ix } = useApp()
  const name = (id?: string) => (id ? (ix.account(id)?.name ?? 'Someone') : 'Someone')
  const events = [...request.events].reverse()

  function line(e: RequestEvent) {
    switch (e.kind) {
      case 'submitted':
        return <>{name(e.byId)} reported this concern.</>
      case 'assigned':
        return (
          <>
            {name(e.byId)} assigned this to {name(e.staffId)}.
          </>
        )
      case 'reassigned':
        return (
          <>
            {name(e.byId)} reassigned this to {name(e.staffId)}.
          </>
        )
      case 'status':
        return (
          <>
            {name(e.byId)} set the status to {e.status ? <RequestChip status={e.status} /> : null}
          </>
        )
      default:
        return <>{name(e.byId)} added a repair note.</>
    }
  }

  return (
    <ol className="log pane" aria-label="Activity log">
      {events.map((e) => (
        <li key={e.id} className="log__row">
          <time className="log__when" dateTime={e.at}>
            <span>{formatDate(e.at)}</span>
            <span className="log__time">{formatTime(e.at)}</span>
          </time>
          <div className="log__what">
            <span className={cx('log__tick', e.kind === 'status' && e.status === 'Resolved' && 'log__tick--done')} aria-hidden="true">
              {e.kind === 'status' && e.status === 'Resolved' ? <Check size={12} strokeWidth={3} /> : null}
            </span>
            <div className="log__text">
              <p className="log__who">{line(e)}</p>
              {e.note ? <p className="log__note">{e.note}</p> : null}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

import { Ban, CircleCheck, CircleDashed, LoaderCircle, TriangleAlert } from 'lucide-react'
import type { BillStatus, RequestStatus } from '@/domain/types'
import { cx } from './cx'

const ICON = { size: 13, strokeWidth: 2.5, 'aria-hidden': true } as const

/**
 * Rubber-stamp status: always icon plus word plus color, never color alone.
 *
 * A stamp is a signal, so default and finished states can go `quiet` in long lists: plain
 * green text with a check. Then only the rows that need a look (Unpaid, Overdue, Pending,
 * In Progress) carry a stamp. Documents always use the full stamp.
 */
export function BillStamp({ status, quiet, className }: { status: BillStatus; quiet?: boolean; className?: string }) {
  switch (status) {
    case 'Paid':
      return quiet ? (
        <span className={cx('status-quiet status-quiet--ok', className)}>
          <CircleCheck {...ICON} />
          Paid
        </span>
      ) : (
        <span className={cx('stamp stamp--paid', className)}>
          <CircleCheck {...ICON} />
          Paid
        </span>
      )
    case 'Overdue':
      return (
        <span className={cx('stamp stamp--overdue', className)}>
          <TriangleAlert {...ICON} />
          Overdue
        </span>
      )
    default:
      return (
        <span className={cx('stamp stamp--unpaid', className)}>
          <CircleDashed {...ICON} />
          Unpaid
        </span>
      )
  }
}

export function RequestStamp({ status, quiet, className }: { status: RequestStatus; quiet?: boolean; className?: string }) {
  switch (status) {
    case 'Resolved':
      return quiet ? (
        <span className={cx('status-quiet status-quiet--ok', className)}>
          <CircleCheck {...ICON} />
          Resolved
        </span>
      ) : (
        <span className={cx('stamp stamp--resolved', className)}>
          <CircleCheck {...ICON} />
          Resolved
        </span>
      )
    case 'In Progress':
      return (
        <span className={cx('stamp stamp--progress', className)}>
          <LoaderCircle {...ICON} />
          In Progress
        </span>
      )
    default:
      return (
        <span className={cx('stamp stamp--pending', className)}>
          <CircleDashed {...ICON} />
          Pending
        </span>
      )
  }
}

/** Active accounts, tenants and units are the default: quiet text. Only the exception gets a stamp. */
export function ActiveStamp({
  active,
  activeLabel = 'Active',
  inactiveLabel = 'Deactivated',
  quiet,
  className,
}: {
  active: boolean
  activeLabel?: string
  inactiveLabel?: string
  quiet?: boolean
  className?: string
}) {
  if (active && quiet) return <span className={cx('status-quiet', className)}>{activeLabel}</span>
  return active ? (
    <span className={cx('stamp stamp--active', className)}>
      <CircleCheck {...ICON} />
      {activeLabel}
    </span>
  ) : (
    <span className={cx('stamp stamp--inactive', className)}>
      <Ban {...ICON} />
      {inactiveLabel}
    </span>
  )
}

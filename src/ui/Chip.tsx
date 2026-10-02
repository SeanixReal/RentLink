import { Ban, CircleCheck, CircleDashed, LoaderCircle, TriangleAlert } from 'lucide-react'
import type { BillStatus, RequestStatus } from '@/domain/types'
import { cx } from './cx'

const ICON = { size: 13, strokeWidth: 2.5, 'aria-hidden': true } as const

/**
 * Status as a glass chip: always icon plus word plus colour, never colour alone.
 *
 * A chip is a signal, so default and finished states can go `quiet` in long lists: plain
 * green text with a check. Then only the rows that need a look (Unpaid, Overdue, Pending,
 * In Progress) carry a chip. Documents always use the full chip.
 */
export function BillChip({ status, quiet, className }: { status: BillStatus; quiet?: boolean; className?: string }) {
  switch (status) {
    case 'Paid':
      return quiet ? (
        <span className={cx('status-quiet status-quiet--ok', className)}>
          <CircleCheck {...ICON} />
          Paid
        </span>
      ) : (
        <span className={cx('chip chip--paid', className)}>
          <CircleCheck {...ICON} />
          Paid
        </span>
      )
    case 'Overdue':
      return (
        <span className={cx('chip chip--overdue', className)}>
          <TriangleAlert {...ICON} />
          Overdue
        </span>
      )
    default:
      return (
        <span className={cx('chip chip--unpaid', className)}>
          <CircleDashed {...ICON} />
          Unpaid
        </span>
      )
  }
}

export function RequestChip({ status, quiet, className }: { status: RequestStatus; quiet?: boolean; className?: string }) {
  switch (status) {
    case 'Resolved':
      return quiet ? (
        <span className={cx('status-quiet status-quiet--ok', className)}>
          <CircleCheck {...ICON} />
          Resolved
        </span>
      ) : (
        <span className={cx('chip chip--resolved', className)}>
          <CircleCheck {...ICON} />
          Resolved
        </span>
      )
    case 'In Progress':
      return (
        <span className={cx('chip chip--progress', className)}>
          <LoaderCircle {...ICON} />
          In Progress
        </span>
      )
    default:
      return (
        <span className={cx('chip chip--pending', className)}>
          <CircleDashed {...ICON} />
          Pending
        </span>
      )
  }
}

/** Active accounts, tenants and units are the default: quiet text. Only the exception gets a chip. */
export function ActiveChip({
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
    <span className={cx('chip chip--active', className)}>
      <CircleCheck {...ICON} />
      {activeLabel}
    </span>
  ) : (
    <span className={cx('chip chip--inactive', className)}>
      <Ban {...ICON} />
      {inactiveLabel}
    </span>
  )
}

import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cx } from './cx'

/** The small header line of a pane: what the record is, and its serial number. */
export function PaneHead({ children, serial }: { children: ReactNode; serial?: string }) {
  return (
    <header className="pane__head">
      <span className="pane__head-text">{children}</span>
      {serial ? <span className="serial">{serial}</span> : null}
    </header>
  )
}

/** A grid of inset fact tiles. */
export function Facts({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('facts', className)}>{children}</div>
}

interface FactProps {
  label: string
  children: ReactNode
  sub?: ReactNode
  /** Takes the whole row, for long values such as an address. */
  wide?: boolean
  className?: string
}

/** One fact tile: a label above its value. */
export function Fact({ label, children, sub, wide, className }: FactProps) {
  return (
    <div className={cx('fact', wide && 'fact--wide', className)}>
      <p className="fact__label">{label}</p>
      <div className="fact__value">{children}</div>
      {sub ? <p className="fact__sub">{sub}</p> : null}
    </div>
  )
}

/** A label and its value on one line. Wrap several in a `lines` container. */
export function Line({
  label,
  sub,
  children,
  total,
  className,
}: {
  label: ReactNode
  sub?: ReactNode
  children: ReactNode
  /** The line that foots a column: stronger rule above, larger label. */
  total?: boolean
  className?: string
}) {
  return (
    <div className={cx('line', total && 'line--total', className)}>
      <span className="line__label">
        {label}
        {sub ? <span className="line__sub">{sub}</span> : null}
      </span>
      <span className="line__value">{children}</span>
    </div>
  )
}

/** The green seal with its date: a paid bill or a receipt. Documents only. */
export function PaidSeal({ date, land }: { date: string; land?: boolean }) {
  return (
    <span className={cx('paid-seal', land && 'paid-seal--land')} role="img" aria-label={`Paid on ${date}`}>
      <span className="paid-seal__check">
        <Check size={16} strokeWidth={3} aria-hidden="true" />
      </span>
      <span className="paid-seal__text">
        Paid
        <small>{date}</small>
      </span>
    </span>
  )
}

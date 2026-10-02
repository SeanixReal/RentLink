import type { ReactNode } from 'react'
import { Scissors } from 'lucide-react'
import { cx } from './cx'

/** The dashed tear line between a statement and its stub, with notches cut into both edges. */
export function Perforation({ label = 'Tear here' }: { label?: string }) {
  return (
    <div className="tear" role="separator" aria-label={label}>
      <span className="tear__notch tear__notch--l" aria-hidden="true" />
      <span className="tear__label" aria-hidden="true">
        <Scissors size={14} strokeWidth={2} />
        {label}
      </span>
      <span className="tear__notch tear__notch--r" aria-hidden="true" />
    </div>
  )
}

/** A joined strip of boxed fields. */
export function Strip({ children, flush, className }: { children: ReactNode; flush?: boolean; className?: string }) {
  return <div className={cx('strip', flush && 'strip--flush', className)}>{children}</div>
}

interface BoxProps {
  label: string
  children: ReactNode
  sub?: ReactNode
  /** Takes extra room, for long values such as an address. */
  wide?: boolean
  /** The Amount Due box: widest, and first in the strip on a phone. */
  amount?: boolean
  className?: string
}

/** One boxed field: a small-caps label above its value. */
export function Box({ label, children, sub, wide, amount, className }: BoxProps) {
  return (
    <div className={cx('box', wide && 'box--wide', amount && 'box--amount', className)}>
      <p className="box__label">{label}</p>
      <div className="box__value">{children}</div>
      {sub ? <p className="box__sub">{sub}</p> : null}
    </div>
  )
}

/** The ink header band that opens every document. */
export function Band({ children, serial }: { children: ReactNode; serial?: string }) {
  return (
    <header className="sheet__band">
      <span>{children}</span>
      {serial ? <span className="serial">{serial}</span> : null}
    </header>
  )
}

/** A label, dotted leader and value on one line. */
export function Leader({
  label,
  sub,
  children,
  total,
  className,
}: {
  label: ReactNode
  sub?: ReactNode
  children: ReactNode
  total?: boolean
  className?: string
}) {
  return (
    <div className={cx('leader', total && 'leader--total', className)}>
      <span className="leader__label">
        {label}
        {sub ? <span className="leader__sub">{sub}</span> : null}
      </span>
      <span className="leader__dots" aria-hidden="true" />
      <span className="leader__value">{children}</span>
    </div>
  )
}

/** The rubber PAID stamp with its date. Documents only. */
export function PaidStamp({ date, land }: { date: string; land?: boolean }) {
  return (
    <span className={cx('paid-stamp', land && 'paid-stamp--land')} role="img" aria-label={`Paid on ${date}`}>
      Paid
      <small>{date}</small>
    </span>
  )
}

/** SVG filter that roughens the PAID stamp's edges a little, like real ink. Render once. */
export function StampFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter id="stamp-rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" />
      </filter>
    </svg>
  )
}

import { useId } from 'react'
import { Link } from 'react-router'
import { cx } from './cx'

/** A ticket stub: rounded body with a notch cut into each side. */
const STUB =
  'M10 3h12a7 7 0 0 1 7 7v3.2a2.8 2.8 0 0 0 0 5.6V22a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7v-3.2a2.8 2.8 0 0 0 0-5.6V10a7 7 0 0 1 7-7z'

/**
 * The RentLink mark: a house in a ticket stub, with the highlighter bar under it. The stub is ink
 * glass now (gradient, sheen, a rim that catches light at opposite corners); the house and the
 * highlighter are the same as ever.
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  const id = useId()
  const body = `${id}-body`
  const sheen = `${id}-sheen`
  const rim = `${id}-rim`
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="logo-mark__stub-a" />
          <stop offset="1" className="logo-mark__stub-b" />
        </linearGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path d={STUB} fill={`url(#${body})`} />
      <path d={STUB} fill={`url(#${sheen})`} />
      <path d={STUB} fill="none" stroke={`url(#${rim})`} strokeWidth="1" />
      <path
        d="M9 15.4 16 9.4l7 6M11.2 14.2v6.6h9.6v-6.6"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="9.5" y="22.7" width="13" height="2.2" rx="1.1" fill="#ffe14d" />
    </svg>
  )
}

interface LogoProps {
  to?: string
  className?: string
}

export function Logo({ to, className }: LogoProps) {
  const inner = (
    <>
      <LogoMark />
      <span className="logo__word">
        Rent<span>Link</span>
      </span>
    </>
  )
  return to ? (
    <Link to={to} className={cx('logo', className)} aria-label="RentLink home">
      {inner}
    </Link>
  ) : (
    <span className={cx('logo', className)}>{inner}</span>
  )
}

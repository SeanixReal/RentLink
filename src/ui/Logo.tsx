import { Link } from 'react-router'
import { cx } from './cx'

/**
 * The RentLink mark: a ticket stub (notched sides) holding a house, with a highlighter bar.
 * `tone="dark"` is for use on the ink rail; `tone="light"` for white or desk backgrounds.
 */
export function LogoMark({ size = 32, tone = 'light' }: { size?: number; tone?: 'light' | 'dark' }) {
  const stub = tone === 'dark' ? '#ffffff' : '#15181f'
  const glyph = tone === 'dark' ? '#15181f' : '#ffffff'
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        d="M5 5h22q2 0 2 2v6a3 3 0 0 0 0 6v6q0 2-2 2H5q-2 0-2-2v-6a3 3 0 0 0 0-6V7q0-2 2-2z"
        fill={stub}
      />
      <path
        d="M9 16.2 16 10l7 6.2M11.3 15v6.4h9.4V15"
        fill="none"
        stroke={glyph}
        strokeWidth="1.9"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <rect x="9.5" y="23.1" width="13" height="2.1" fill="#ffe14d" />
    </svg>
  )
}

interface LogoProps {
  tone?: 'light' | 'dark'
  to?: string
  className?: string
}

export function Logo({ tone = 'light', to, className }: LogoProps) {
  const inner = (
    <>
      <LogoMark tone={tone} />
      <span className="logo__word" style={{ color: tone === 'dark' ? '#ffffff' : '#15181f' }}>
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

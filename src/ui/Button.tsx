import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import type { LinkProps } from 'react-router'
import { cx } from './cx'

/** `danger-ghost` is the quiet red text button for destructive actions repeated down a list. */
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost'

interface Shared {
  variant?: Variant
  size?: 'md' | 'sm'
  block?: boolean
  icon?: ReactNode
}

function classes({ variant = 'secondary', size = 'md', block }: Shared, extra?: string) {
  return cx('btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', extra)
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Shared {
  /** Shows a spinner, keeps the button's width, and blocks further clicks. */
  loading?: boolean
}

export function Button({
  variant,
  size,
  block,
  icon,
  loading,
  children,
  className,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, block }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {icon ? <span className="btn__icon">{icon}</span> : null}
      <span className="btn__label">{children}</span>
      {loading ? <span className="spinner btn__spinner" aria-hidden="true" /> : null}
    </button>
  )
}

export function ButtonLink({
  variant,
  size,
  block,
  icon,
  children,
  className,
  ...rest
}: LinkProps & Shared) {
  return (
    <Link className={classes({ variant, size, block }, className)} {...rest}>
      {icon ? <span className="btn__icon">{icon}</span> : null}
      <span className="btn__label">{children}</span>
    </Link>
  )
}

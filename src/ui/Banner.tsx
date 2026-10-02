import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { cx } from './cx'

type Tone = 'info' | 'warn' | 'error' | 'success'

const ICONS = { info: Info, warn: TriangleAlert, error: CircleAlert, success: CircleCheck }

interface BannerProps {
  tone?: Tone
  title?: string
  children?: ReactNode
  actions?: ReactNode
  className?: string
}

export function Banner({ tone = 'info', title, children, actions, className }: BannerProps) {
  const Icon = ICONS[tone]
  return (
    <div className={cx('banner', `banner--${tone}`, className)} role={tone === 'error' ? 'alert' : undefined}>
      <Icon className="banner__icon" size={18} strokeWidth={2} aria-hidden="true" />
      <div className="banner__body">
        {title ? <p className="banner__title">{title}</p> : null}
        {children ? <div>{children}</div> : null}
        {actions ? <div className="banner__actions">{actions}</div> : null}
      </div>
    </div>
  )
}

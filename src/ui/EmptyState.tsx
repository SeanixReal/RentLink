import type { ReactNode } from 'react'
import { cx } from './cx'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  children?: ReactNode
  /** Numbered next steps that teach the interface. */
  steps?: string[]
  action?: ReactNode
  flush?: boolean
}

/** Empty lists say what belongs here and what to do next. */
export function EmptyState({ icon, title, children, steps, action, flush }: EmptyStateProps) {
  return (
    <div className={cx('empty', flush && 'empty--flush')}>
      <span className="empty__icon" aria-hidden="true">
        {icon}
      </span>
      <h2 className="empty__title">{title}</h2>
      {children ? <p className="empty__body">{children}</p> : null}
      {steps ? (
        <ol className="empty__steps">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      ) : null}
      {action}
    </div>
  )
}

import type { ReactNode } from 'react'
import { cx } from './cx'

/** A serial number (BL-, RC-, MR-): always the monospaced face, never broken across lines. */
export function Serial({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx('mono', 'nowrap', className)}>{children}</span>
}

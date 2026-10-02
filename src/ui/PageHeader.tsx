import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'
import { useDocumentTitle } from './hooks'

interface PageHeaderProps {
  /** Names the kind of document or record, in small caps above the title. */
  eyebrow?: string
  title: string
  meta?: ReactNode
  actions?: ReactNode
  back?: { to: string; label: string }
}

export function PageHeader({ eyebrow, title, meta, actions, back }: PageHeaderProps) {
  useDocumentTitle(title)
  return (
    <div>
      {back ? (
        <Link className="back-link" to={back.to}>
          <ChevronLeft size={18} strokeWidth={2.25} aria-hidden="true" />
          {back.label}
        </Link>
      ) : null}
      <header className="page-head">
        <div className="page-head__text">
          {eyebrow ? <p className="page-head__eyebrow">{eyebrow}</p> : null}
          <h1 className="page-head__title">{title}</h1>
          {meta ? <p className="page-head__meta">{meta}</p> : null}
        </div>
        {actions ? <div className="page-head__actions">{actions}</div> : null}
      </header>
    </div>
  )
}

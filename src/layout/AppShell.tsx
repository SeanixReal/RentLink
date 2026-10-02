import { useEffect, useRef, useState } from 'react'
import { LogOut, Menu, RotateCcw, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { ROLE_LABEL } from '@/domain/types'
import type { Account } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Logo } from '@/ui/Logo'
import { useToast } from '@/ui/Toast'
import { NAV, HOME, useNavBadges } from './nav'
import type { NavBadge, NavItem } from './nav'

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

function PropertySwitcher({ id, className, tone = 'dark' }: { id: string; className?: string; tone?: 'dark' | 'light' }) {
  const { db, me, selectedPropertyId, setSelectedPropertyId } = useApp()
  const mine = db.properties.filter((p) => p.landlordId === me?.id)
  const value = mine.some((p) => p.id === selectedPropertyId) ? selectedPropertyId : 'all'
  return (
    <div className={className}>
      <label className={tone === 'dark' ? 'scope__label sr-only' : 'field__label'} htmlFor={id}>
        Property
      </label>
      <select
        id={id}
        className={tone === 'dark' ? 'select select--dark' : 'select'}
        value={value}
        onChange={(e) => setSelectedPropertyId(e.target.value)}
        disabled={mine.length === 0}
      >
        <option value="all">All properties</option>
        {mine.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  )
}

function BadgeMark({ badge, className }: { badge?: NavBadge; className?: string }) {
  if (!badge || badge.count === 0) return null
  return (
    <span className={className} aria-label={`${badge.count} ${badge.label}`}>
      {badge.count}
    </span>
  )
}

/** The property switcher belongs on list pages. On a single bill or request it only pushes the content down. */
const SCOPED_ROUTES = [
  '/landlord',
  '/landlord/rentals',
  '/landlord/billing',
  '/landlord/payments',
  '/landlord/maintenance',
  '/landlord/announcements',
]

export function AppShell() {
  const { me, signOut, resetDemo } = useApp()
  const user = me as Account
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const badges = useNavBadges()
  const sheetRef = useRef<HTMLDialogElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const items = NAV[user.role]
  const tabs = items.filter((i) => i.primary)
  const overflow = items.filter((i) => !i.primary)

  // Move focus to the page content after navigating, like a new page load.
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [location.pathname])

  function leave() {
    signOut()
    navigate('/login', { replace: true })
  }

  function openSheet() {
    sheetRef.current?.showModal()
  }

  function closeSheet() {
    sheetRef.current?.close()
  }

  function onReset() {
    setConfirmReset(false)
    closeSheet()
    resetDemo()
    navigate('/login', { replace: true })
    toast.push({ title: 'Demo data reset', body: 'Sample records are back to how they started.' })
  }

  function railLink(item: NavItem) {
    const Icon = item.icon
    return (
      <NavLink key={item.to} to={item.to} end={item.end} className="rail__link">
        <span className="rail__mark">
          <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{item.label}</span>
        </span>
        <BadgeMark badge={badges[item.to]} className={`rail__badge${badges[item.to]?.alert ? ' rail__badge--alert' : ''}`} />
      </NavLink>
    )
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <aside className="rail" aria-label="Main navigation">
        <div className="rail__head">
          <Logo tone="dark" to={HOME[user.role]} />
          <p className="rail__role">{ROLE_LABEL[user.role]}</p>
        </div>
        {user.role === 'landlord' ? (
          <div className="scope">
            <span className="scope__label" aria-hidden="true">
              Property
            </span>
            <PropertySwitcher id="scope-rail" />
          </div>
        ) : null}
        <nav className="rail__nav">{items.map(railLink)}</nav>
        <div className="rail__foot">
          <p className="rail__proto">
            <strong>Prototype</strong>
            <br />
            Sample data in your browser. No backend.
          </p>
          <div className="account">
            <span className="avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <span className="account__text">
              <span className="account__name">{user.name}</span>
              <span className="account__sub">{user.email}</span>
            </span>
          </div>
          <div className="rail__actions">
            <button type="button" className="rail__btn" onClick={leave}>
              <LogOut size={15} strokeWidth={2} aria-hidden="true" />
              Sign out
            </button>
            <button type="button" className="rail__btn" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} strokeWidth={2} aria-hidden="true" />
              Reset demo
            </button>
          </div>
        </div>
      </aside>

      <div className="shell__body">
        <header className="topbar">
          <Logo tone="dark" to={HOME[user.role]} />
          <span className="topbar__spacer" />
          <button type="button" className="topbar__account" onClick={openSheet} aria-label="Menu and account">
            <span className="avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
          </button>
        </header>

        <main id="main" className="main" tabIndex={-1}>
          {user.role === 'landlord' && SCOPED_ROUTES.includes(location.pathname) ? (
            <PropertySwitcher id="scope-inline" className="scope-inline" tone="light" />
          ) : null}
          <div className="page">
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="tabbar" aria-label="Main navigation">
        {tabs.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className="tabbar__item">
              <span className="tabbar__icon">
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span>{item.short}</span>
              <BadgeMark
                badge={badges[item.to]}
                className={`tabbar__badge${badges[item.to]?.alert ? ' tabbar__badge--alert' : ''}`}
              />
            </NavLink>
          )
        })}
        {overflow.length > 0 ? (
          <button type="button" className="tabbar__item" onClick={openSheet}>
            <span className="tabbar__icon">
              <Menu size={20} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span>More</span>
          </button>
        ) : null}
      </nav>

      <dialog
        ref={sheetRef}
        className="menu-sheet"
        aria-label="Menu and account"
        onClick={(e) => {
          if (e.target === sheetRef.current) closeSheet()
        }}
      >
        <div className="menu-sheet__head">
          <div className="account">
            <span className="avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <span className="account__text">
              <span className="account__name" style={{ color: 'var(--ink)' }}>
                {user.name}
              </span>
              <span className="account__sub" style={{ color: 'var(--ink-soft)' }}>
                {ROLE_LABEL[user.role]}
              </span>
            </span>
          </div>
          <button type="button" className="btn btn--sm" onClick={closeSheet} aria-label="Close menu">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        {overflow.length > 0 ? (
          <nav className="menu-sheet__links" aria-label="More pages">
            {overflow.map((item) => {
              const Icon = item.icon
              return (
                <NavLink key={item.to} to={item.to} className="menu-sheet__link" onClick={closeSheet}>
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        ) : null}
        <div className="menu-sheet__foot">
          <p className="muted" style={{ fontSize: 'var(--fs-meta)' }}>
            Prototype: sample data in your browser, no backend.
          </p>
          <button type="button" className="btn btn--block" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} aria-hidden="true" />
            Reset demo data
          </button>
          <button type="button" className="btn btn--primary btn--block" onClick={leave}>
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </dialog>

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        confirmLabel="Reset data"
        danger
        onConfirm={onReset}
        onCancel={() => setConfirmReset(false)}
      >
        Every bill, payment, request and account you changed goes back to the original sample data, and you will be
        signed out.
      </ConfirmDialog>
    </div>
  )
}

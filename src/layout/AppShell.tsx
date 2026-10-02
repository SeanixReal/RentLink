import { useEffect, useRef, useState } from 'react'
import { LogOut, Menu, RotateCcw, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { ROLE_LABEL } from '@/domain/types'
import type { Account } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { Avatar } from '@/ui/Avatar'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Logo } from '@/ui/Logo'
import { ThemeToggle } from '@/ui/ThemeToggle'
import { useToast } from '@/ui/Toast'
import { useThumb } from '@/ui/useThumb'
import { NAV, HOME, useNavBadges } from './nav'
import type { NavBadge, NavItem } from './nav'

function PropertySwitcher({ id, className }: { id: string; className?: string }) {
  const { db, me, selectedPropertyId, setSelectedPropertyId } = useApp()
  const mine = db.properties.filter((p) => p.landlordId === me?.id)
  const value = mine.some((p) => p.id === selectedPropertyId) ? selectedPropertyId : 'all'
  return (
    <div className={className}>
      <label className="field__label" htmlFor={id}>
        Property
      </label>
      <select
        id={id}
        className="select"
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
  const navRef = useThumb<HTMLElement>()
  const tabsRef = useThumb<HTMLElement>()
  const [confirmReset, setConfirmReset] = useState(false)
  const items = NAV[user.role]
  const tabs = items.filter((i) => i.primary)
  const overflow = items.filter((i) => !i.primary)

  // Each role gets its own hue in the colour field behind the glass.
  useEffect(() => {
    document.documentElement.dataset.role = user.role
    return () => {
      delete document.documentElement.dataset.role
    }
  }, [user.role])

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

  function sidebarLink(item: NavItem) {
    const Icon = item.icon
    return (
      <NavLink key={item.to} to={item.to} end={item.end} className="sidebar__link">
        <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
        <span>{item.label}</span>
        <BadgeMark badge={badges[item.to]} className={`badge${badges[item.to]?.alert ? ' badge--alert' : ''}`} />
      </NavLink>
    )
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <aside className="sidebar float" aria-label="Sidebar">
        <div className="sidebar__inner">
          <div className="sidebar__head">
            <Logo to={HOME[user.role]} />
            <p className="sidebar__role">{ROLE_LABEL[user.role]}</p>
          </div>
          {user.role === 'landlord' ? <PropertySwitcher id="scope-sidebar" className="field" /> : null}
          <nav ref={navRef} className="sidebar__nav" aria-label="Main navigation">
            <span className="thumb" aria-hidden="true" />
            {items.map(sidebarLink)}
          </nav>
          <div className="sidebar__foot">
            <p className="sidebar__proto">
              <strong>Prototype</strong>
              <br />
              Sample data in your browser. No backend.
            </p>
            <div className="account">
              <Avatar name={user.name} />
              <span className="account__text">
                <span className="account__name">{user.name}</span>
                <span className="account__sub">{user.email}</span>
              </span>
            </div>
            <div className="theme-row">
              Appearance
              <ThemeToggle />
            </div>
            <div className="sidebar__actions">
              <Button size="sm" icon={<LogOut size={15} strokeWidth={2} aria-hidden="true" />} onClick={leave}>
                Sign out
              </Button>
              <Button size="sm" icon={<RotateCcw size={15} strokeWidth={2} aria-hidden="true" />} onClick={() => setConfirmReset(true)}>
                Reset demo
              </Button>
            </div>
          </div>
        </div>
      </aside>

      <div className="shell__body">
        <header className="topbar float">
          <Logo to={HOME[user.role]} />
          <span className="topbar__spacer" />
          <button type="button" className="topbar__account" onClick={openSheet} aria-label="Menu and account">
            <Avatar name={user.name} />
          </button>
        </header>

        <main id="main" className="main" tabIndex={-1}>
          {user.role === 'landlord' && SCOPED_ROUTES.includes(location.pathname) ? (
            <PropertySwitcher id="scope-inline" className="scope-inline" />
          ) : null}
          <div className="page" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>

      <nav ref={tabsRef} className="tabbar float" aria-label="Main navigation">
        <span className="thumb" aria-hidden="true" />
        {tabs.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className="tabbar__item">
              <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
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
            <Menu size={20} strokeWidth={1.9} aria-hidden="true" />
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
        <span className="menu-sheet__grab" aria-hidden="true" />
        <div className="menu-sheet__head">
          <div className="account">
            <Avatar name={user.name} />
            <span className="account__text">
              <span className="account__name">{user.name}</span>
              <span className="account__sub">{ROLE_LABEL[user.role]}</span>
            </span>
          </div>
          <Button size="sm" onClick={closeSheet} aria-label="Close menu">
            <X size={16} aria-hidden="true" />
          </Button>
        </div>
        {overflow.length > 0 ? (
          <nav className="menu-sheet__links" aria-label="More pages">
            {overflow.map((item) => {
              const Icon = item.icon
              return (
                <NavLink key={item.to} to={item.to} className="menu-sheet__link" onClick={closeSheet}>
                  <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        ) : null}
        <div className="menu-sheet__foot">
          <div className="theme-row">
            Appearance
            <ThemeToggle />
          </div>
          <p className="muted" style={{ fontSize: 'var(--fs-meta)' }}>
            Prototype: sample data in your browser, no backend.
          </p>
          <Button block icon={<RotateCcw size={16} aria-hidden="true" />} onClick={() => setConfirmReset(true)}>
            Reset demo data
          </Button>
          <Button variant="primary" block icon={<LogOut size={16} aria-hidden="true" />} onClick={leave}>
            Sign out
          </Button>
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

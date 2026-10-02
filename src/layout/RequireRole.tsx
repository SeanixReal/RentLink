import { Navigate, useLocation } from 'react-router'
import type { Role } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { AppShell } from './AppShell'
import { Forbidden } from './ErrorPages'

/**
 * Guards a role's section of the app (FR-10).
 * Signed out: go to sign-in. Wrong role: show "no access". Right role: the app shell.
 */
export function RequireRole({ role }: { role: Role }) {
  const { me } = useApp()
  const location = useLocation()
  if (!me) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (me.role !== role) return <Forbidden />
  return <AppShell />
}

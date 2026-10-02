import { useMemo } from 'react'
import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate } from '@/domain/dates'
import { ROLES, ROLE_LABEL } from '@/domain/types'
import type { Account, Role } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { ButtonLink } from '@/ui/Button'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { PageHeader } from '@/ui/PageHeader'
import { ActiveStamp } from '@/ui/Stamp'

interface RoleRow {
  role: Role
  active: number
  inactive: number
}

export function AdminDashboard() {
  const { db } = useApp()

  const rows = useMemo<RoleRow[]>(
    () =>
      ROLES.map((role) => ({
        role,
        active: db.accounts.filter((a) => a.role === role && a.active).length,
        inactive: db.accounts.filter((a) => a.role === role && !a.active).length,
      })),
    [db.accounts],
  )
  const totalActive = rows.reduce((n, r) => n + r.active, 0)
  const totalInactive = rows.reduce((n, r) => n + r.inactive, 0)
  const recent = useMemo(
    () => [...db.accounts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [db.accounts],
  )

  const columns: Column<RoleRow>[] = [
    { key: 'role', header: 'Role', primary: true, render: (r) => <span className="ledger__primary">{ROLE_LABEL[r.role]}</span> },
    { key: 'active', header: 'Active', numeric: true, render: (r) => r.active },
    { key: 'inactive', header: 'Deactivated', numeric: true, render: (r) => r.inactive },
    { key: 'total', header: 'Total', numeric: true, render: (r) => r.active + r.inactive },
  ]

  return (
    <>
      <PageHeader
        title="Accounts overview"
        meta="Everyone who can sign in to RentLink, by role."
        actions={
          <ButtonLink variant="primary" to="/admin/accounts/new" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />}>
            Add account
          </ButtonLink>
        }
      />

      <section aria-labelledby="reg-title">
        <div className="section-head">
          <h2 id="reg-title">Register of accounts</h2>
          <Link to="/admin/accounts">Manage accounts</Link>
        </div>
        <Ledger
          rows={rows}
          columns={columns}
          getKey={(r) => r.role}
          caption="Accounts by role"
          footer={
            <tr>
              <td data-primary="">All accounts</td>
              <td className="is-num" data-label="Active">
                {totalActive}
              </td>
              <td className="is-num" data-label="Deactivated">
                {totalInactive}
              </td>
              <td className="is-num" data-label="Total">
                {totalActive + totalInactive}
              </td>
            </tr>
          }
        />
      </section>

      <section aria-labelledby="recent-title">
        <div className="section-head">
          <h2 id="recent-title">Recently added</h2>
        </div>
        <ul className="rows">
          {recent.map((a: Account) => (
            <li key={a.id}>
              <Link className="row-link" to={`/admin/accounts/${a.id}`}>
                <span className="row-link__main">
                  <span className="row-link__title">{a.name}</span>
                  <span className="row-link__sub">
                    {ROLE_LABEL[a.role]} · {a.email} · added {formatDate(a.createdAt)}
                  </span>
                </span>
                <span className="row-link__aside">
                  <ActiveStamp active={a.active} quiet />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

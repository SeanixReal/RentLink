import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { Link } from 'react-router'
import { formatDate } from '@/domain/dates'
import { ROLES, ROLE_LABEL } from '@/domain/types'
import type { Account, Role } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { Button, ButtonLink } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { EmptyState } from '@/ui/EmptyState'
import { SelectField, TextField } from '@/ui/Field'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { PageHeader } from '@/ui/PageHeader'
import { Segmented } from '@/ui/Segmented'
import { ActiveStamp } from '@/ui/Stamp'
import { useToast } from '@/ui/Toast'

type StatusFilter = 'all' | 'active' | 'inactive'

export function AccountsPage() {
  const { db, me, actions } = useApp()
  const toast = useToast()
  const [role, setRole] = useState<'all' | Role>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState<Account | null>(null)

  const counts = useMemo(
    () => ({
      all: db.accounts.length,
      active: db.accounts.filter((a) => a.active).length,
      inactive: db.accounts.filter((a) => !a.active).length,
    }),
    [db.accounts],
  )

  const q = query.trim().toLowerCase()
  const rows = db.accounts
    .filter(
      (a) =>
        (role === 'all' || a.role === role) &&
        (status === 'all' || (status === 'active') === a.active) &&
        (q === '' || a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)),
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  async function setActive(account: Account, active: boolean) {
    const result = await actions.setAccountActive(account.id, active)
    setTarget(null)
    toast.push(
      result.ok
        ? {
            title: active ? `${account.name} reactivated` : `${account.name} deactivated`,
            body: active ? 'They can sign in again.' : 'They can no longer sign in. Their records stay on file.',
          }
        : { title: 'Couldn’t update the account', body: result.message, tone: 'error' },
    )
  }

  const columns: Column<Account>[] = [
    {
      key: 'name',
      header: 'Account',
      primary: true,
      render: (a) => (
        <>
          <Link className="ledger__primary" to={`/admin/accounts/${a.id}`}>
            {a.name}
          </Link>
          <span className="ledger__sub">{a.email}</span>
        </>
      ),
    },
    { key: 'role', header: 'Role', render: (a) => ROLE_LABEL[a.role] },
    { key: 'contact', header: 'Contact', low: true, render: (a) => a.contactNumber },
    { key: 'created', header: 'Added', low: true, render: (a) => formatDate(a.createdAt) },
    { key: 'status', header: 'Status', render: (a) => <ActiveStamp active={a.active} quiet /> },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (a) => (
        <>
          <ButtonLink size="sm" to={`/admin/accounts/${a.id}`}>
            Edit
          </ButtonLink>
          {a.active ? (
            <Button size="sm" variant="danger-ghost" onClick={() => setTarget(a)} disabled={a.id === me?.id} title={a.id === me?.id ? 'You can’t deactivate your own account' : undefined}>
              Deactivate
            </Button>
          ) : (
            <Button size="sm" onClick={() => setActive(a, true)}>
              Reactivate
            </Button>
          )}
        </>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Accounts"
        meta="Create accounts, assign roles, and turn access on or off."
        actions={
          <ButtonLink variant="primary" to="/admin/accounts/new" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />}>
            Add account
          </ButtonLink>
        }
      />
      <section className="stack" aria-label="Accounts">
        <div className="toolbar">
          <Segmented<StatusFilter>
            label="Filter by status"
            className="seg--3"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'All', count: counts.all },
              { value: 'active', label: 'Active', count: counts.active },
              { value: 'inactive', label: 'Deactivated', count: counts.inactive },
            ]}
          />
          <SelectField
            className="toolbar__field"
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'all' | Role)}
            options={[{ value: 'all', label: 'All roles' }, ...ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))]}
          />
          <TextField
            className="toolbar__field toolbar__search"
            label="Search"
            type="search"
            placeholder="Name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </div>
        <p className="muted" role="status">
          {rows.length} {rows.length === 1 ? 'account' : 'accounts'}
        </p>
        {rows.length === 0 ? (
          <EmptyState icon={<Search size={20} strokeWidth={2} />} title="No accounts match">
            Try another role, status or search.
          </EmptyState>
        ) : (
          <Ledger rows={rows} columns={columns} getKey={(a) => a.id} caption="User accounts" />
        )}
      </section>

      <ConfirmDialog
        open={target !== null}
        title={`Deactivate ${target?.name}?`}
        confirmLabel="Deactivate account"
        danger
        onConfirm={() => (target ? setActive(target, false) : undefined)}
        onCancel={() => setTarget(null)}
      >
        They won’t be able to sign in. Their bills, requests and receipts stay on file, and you can reactivate the
        account later.
      </ConfirmDialog>
    </>
  )
}

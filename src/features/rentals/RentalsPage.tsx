import { useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Building, DoorOpen, Plus, Search, UserPlus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { activeAgreementForUnit } from '@/domain/access'
import { formatDate, ordinal } from '@/domain/dates'
import { parseAmount } from '@/domain/money'
import { PROPERTY_TYPES } from '@/domain/types'
import type { Property, PropertyType, Unit } from '@/domain/types'
import { useApp } from '@/store/AppStore'
import { useLandlordScope } from '@/store/scopes'
import type { TenantRow } from '@/store/scopes'
import { Banner } from '@/ui/Banner'
import { Button, ButtonLink } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { EmptyState } from '@/ui/EmptyState'
import { MoneyField, SelectField, TextAreaField, TextField } from '@/ui/Field'
import { Ledger } from '@/ui/Ledger'
import type { Column } from '@/ui/Ledger'
import { Money } from '@/ui/Money'
import { PageHeader } from '@/ui/PageHeader'
import { Segmented } from '@/ui/Segmented'
import { ActiveStamp } from '@/ui/Stamp'
import { TabPanel, Tabs } from '@/ui/Tabs'
import { useFocusFirstInvalid } from '@/ui/hooks'
import { useToast } from '@/ui/Toast'

type TabId = 'tenants' | 'units' | 'properties'
const TABS: TabId[] = ['tenants', 'units', 'properties']

export function RentalsPage() {
  const [params, setParams] = useSearchParams()
  const scope = useLandlordScope()
  const requested = params.get('tab') as TabId | null
  const tab: TabId = requested && TABS.includes(requested) ? requested : 'tenants'
  const setTab = (t: string) => setParams(t === 'tenants' ? {} : { tab: t }, { replace: true })

  return (
    <>
      <PageHeader
        title="Tenants & units"
        meta="Keep tenants, units and rental agreements in one organized record."
        actions={
          <ButtonLink variant="primary" to="/landlord/rentals/tenants/new" icon={<UserPlus size={16} aria-hidden="true" />}>
            Add tenant
          </ButtonLink>
        }
      />
      <div>
        <Tabs
          idPrefix="rentals"
          label="Rental records"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'tenants', label: 'Tenants', count: scope.tenants.filter((t) => t.agreement.active).length },
            { id: 'units', label: 'Units', count: scope.units.length },
            { id: 'properties', label: 'Properties', count: scope.properties.length },
          ]}
        />
        <TabPanel idPrefix="rentals" id="tenants" active={tab === 'tenants'}>
          <TenantsTab />
        </TabPanel>
        <TabPanel idPrefix="rentals" id="units" active={tab === 'units'}>
          <UnitsTab goProperties={() => setTab('properties')} />
        </TabPanel>
        <TabPanel idPrefix="rentals" id="properties" active={tab === 'properties'}>
          <PropertiesTab />
        </TabPanel>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ Tenants */

type TenantFilter = 'active' | 'ended' | 'all'

function TenantsTab() {
  const { actions } = useApp()
  const scope = useLandlordScope()
  const toast = useToast()
  const [filter, setFilter] = useState<TenantFilter>('active')
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState<TenantRow | null>(null)

  const counts = useMemo(
    () => ({
      active: scope.tenants.filter((t) => t.agreement.active).length,
      ended: scope.tenants.filter((t) => !t.agreement.active).length,
      all: scope.tenants.length,
    }),
    [scope.tenants],
  )
  const q = query.trim().toLowerCase()
  const rows = scope.tenants.filter(
    (t) =>
      (filter === 'all' || (filter === 'active') === t.agreement.active) &&
      (q === '' || t.tenant.name.toLowerCase().includes(q) || t.unit.label.toLowerCase().includes(q)),
  )

  async function deactivate() {
    if (!target) return
    const result = await actions.setAgreementActive(target.agreement.id, false)
    setTarget(null)
    toast.push(
      result.ok
        ? { title: `${target.tenant.name}’s rental ended`, body: `${target.unit.label} is vacant. Bills and receipts stay on file.` }
        : { title: 'Couldn’t deactivate', body: result.message, tone: 'error' },
    )
  }

  async function reactivate(row: TenantRow) {
    const result = await actions.setAgreementActive(row.agreement.id, true)
    toast.push(
      result.ok
        ? { title: `${row.tenant.name} is active again`, body: `Linked to ${row.unit.label}.` }
        : { title: 'Couldn’t reactivate', body: result.message, tone: 'error' },
    )
  }

  const columns: Column<TenantRow>[] = [
    {
      key: 'tenant',
      header: 'Tenant',
      primary: true,
      render: (t) => (
        <>
          <Link className="ledger__primary" to={`/landlord/rentals/tenants/${t.agreement.id}`}>
            {t.tenant.name}
          </Link>
          <span className="ledger__sub">{t.tenant.contactNumber}</span>
        </>
      ),
    },
    {
      key: 'unit',
      header: 'Unit',
      render: (t) => (
        <>
          <span className="ledger__primary">{t.unit.label}</span>
          <span className="ledger__sub">{t.property.name}</span>
        </>
      ),
    },
    {
      key: 'rent',
      header: 'Rent',
      numeric: true,
      render: (t) => (
        <>
          <Money value={t.agreement.monthlyRent} />
          <span className="ledger__sub">Due on the {ordinal(t.agreement.dueDay)}</span>
        </>
      ),
    },
    {
      key: 'lease',
      header: 'Lease',
      low: true,
      render: (t) => `${formatDate(t.agreement.startDate)} to ${formatDate(t.agreement.endDate)}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <ActiveStamp active={t.agreement.active} inactiveLabel="Ended" quiet />,
    },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (t) => (
        <>
          <ButtonLink size="sm" to={`/landlord/rentals/tenants/${t.agreement.id}`}>
            Edit
          </ButtonLink>
          {t.agreement.active ? (
            <>
              <ButtonLink size="sm" to={`/landlord/billing/new?agreement=${t.agreement.id}`}>
                Bill
              </ButtonLink>
              <Button size="sm" variant="danger-ghost" onClick={() => setTarget(t)}>
                Deactivate
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => reactivate(t)}>
              Reactivate
            </Button>
          )}
        </>
      ),
    },
  ]

  return (
    <div className="stack">
      {scope.unlinked.length > 0 ? (
        <Banner
          tone="warn"
          title={`${scope.unlinked.length} registered tenant ${scope.unlinked.length === 1 ? 'account isn’t' : 'accounts aren’t'} linked to a unit`}
          actions={scope.unlinked.slice(0, 3).map((a) => (
            <ButtonLink key={a.id} size="sm" to={`/landlord/rentals/tenants/new?account=${a.id}`}>
              Link {a.name}
            </ButtonLink>
          ))}
        >
          They can sign in but can’t see bills or report problems until you link them to a unit.
        </Banner>
      ) : null}

      {scope.tenants.length === 0 ? (
        <EmptyState
          icon={<UserPlus size={20} strokeWidth={2} />}
          title="No tenants yet"
          steps={['Make sure the unit exists on the Units tab.', 'Add the tenant and link them to the unit.', 'Generate their first bill.']}
          action={
            <ButtonLink variant="primary" to="/landlord/rentals/tenants/new">
              Add a tenant
            </ButtonLink>
          }
        >
          A tenant’s account, unit and rental terms live together in one record.
        </EmptyState>
      ) : (
        <>
          <div className="toolbar">
            <Segmented<TenantFilter>
              label="Filter tenants"
              value={filter}
              onChange={setFilter}
              className="seg--3"
              options={[
                { value: 'active', label: 'Active', count: counts.active },
                { value: 'ended', label: 'Ended', count: counts.ended },
                { value: 'all', label: 'All', count: counts.all },
              ]}
            />
            <TextField
              className="toolbar__field toolbar__search"
              label="Search"
              type="search"
              placeholder="Tenant or unit"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState icon={<Search size={20} strokeWidth={2} />} title="No tenants match">
              Try another filter or search.
            </EmptyState>
          ) : (
            <Ledger rows={rows} columns={columns} getKey={(t) => t.agreement.id} caption="Tenants and rental agreements" />
          )}
        </>
      )}

      <ConfirmDialog
        open={target !== null}
        title={`End ${target?.tenant.name}’s rental?`}
        confirmLabel="Deactivate rental"
        danger
        onConfirm={deactivate}
        onCancel={() => setTarget(null)}
      >
        {target?.unit.label} becomes vacant and {target?.tenant.name} is no longer linked to it. Their bills, payments and
        receipts stay on file. You can reactivate the rental later if the unit is still vacant.
      </ConfirmDialog>
    </div>
  )
}

/* -------------------------------------------------------------------- Units */

function UnitsTab({ goProperties }: { goProperties: () => void }) {
  const { db, ix, actions } = useApp()
  const scope = useLandlordScope()
  const toast = useToast()
  const [editing, setEditing] = useState<Unit | 'new' | null>(null)
  const [target, setTarget] = useState<Unit | null>(null)

  async function deactivate() {
    if (!target) return
    const result = await actions.setUnitActive(target.id, false)
    setTarget(null)
    toast.push(
      result.ok
        ? { title: `${target.label} deactivated`, body: 'It no longer appears when you link tenants.' }
        : { title: 'Couldn’t deactivate', body: result.message, tone: 'error' },
    )
  }

  async function reactivate(unit: Unit) {
    const result = await actions.setUnitActive(unit.id, true)
    toast.push(
      result.ok
        ? { title: `${unit.label} is active again` }
        : { title: 'Couldn’t reactivate', body: result.message, tone: 'error' },
    )
  }

  if (scope.properties.length === 0) {
    return (
      <EmptyState
        icon={<Building size={20} strokeWidth={2} />}
        title="Add a property first"
        action={
          <Button variant="primary" onClick={goProperties}>
            Add a property
          </Button>
        }
      >
        Units belong to a property such as an apartment building or dormitory.
      </EmptyState>
    )
  }

  const columns: Column<Unit>[] = [
    {
      key: 'unit',
      header: 'Unit',
      primary: true,
      render: (u) => (
        <>
          <span className="ledger__primary">{u.label}</span>
          <span className="ledger__sub">{u.description || 'No description'}</span>
        </>
      ),
    },
    { key: 'property', header: 'Property', low: true, render: (u) => ix.property(u.propertyId)?.name },
    { key: 'rent', header: 'Rent', numeric: true, render: (u) => <Money value={u.monthlyRent} /> },
    {
      key: 'occupant',
      header: 'Occupant',
      render: (u) => {
        const a = activeAgreementForUnit(db, u.id)
        return a ? ix.account(a.tenantId)?.name : <span className="muted">Vacant</span>
      },
    },
    { key: 'status', header: 'Status', render: (u) => <ActiveStamp active={u.active} quiet /> },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (u) => (
        <>
          <Button size="sm" onClick={() => setEditing(u)}>
            Edit
          </Button>
          {u.active ? (
            <Button size="sm" variant="danger-ghost" onClick={() => setTarget(u)} disabled={Boolean(activeAgreementForUnit(db, u.id))} title={activeAgreementForUnit(db, u.id) ? 'This unit has a tenant' : undefined}>
              Deactivate
            </Button>
          ) : (
            <Button size="sm" onClick={() => reactivate(u)}>
              Reactivate
            </Button>
          )}
        </>
      ),
    },
  ]

  return (
    <div className="stack">
      {editing ? (
        <UnitForm key={editing === 'new' ? 'new' : editing.id} unit={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />
      ) : (
        <div className="toolbar toolbar--end">
          <Button variant="primary" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />} onClick={() => setEditing('new')}>
            Add unit
          </Button>
        </div>
      )}

      {scope.units.length === 0 ? (
        <EmptyState icon={<DoorOpen size={20} strokeWidth={2} />} title="No units in this property yet">
          Add a unit with its monthly rent, then link a tenant to it.
        </EmptyState>
      ) : (
        <Ledger rows={scope.units} columns={columns} getKey={(u) => u.id} caption="Units" />
      )}

      <ConfirmDialog
        open={target !== null}
        title={`Deactivate ${target?.label}?`}
        confirmLabel="Deactivate unit"
        danger
        onConfirm={deactivate}
        onCancel={() => setTarget(null)}
      >
        A deactivated unit can’t be rented to a tenant until you reactivate it. Past bills stay on file.
      </ConfirmDialog>
    </div>
  )
}

function UnitForm({ unit, onDone }: { unit?: Unit; onDone: () => void }) {
  const { actions } = useApp()
  const scope = useLandlordScope()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const [propertyId, setPropertyId] = useState(unit?.propertyId ?? scope.scoped[0]?.id ?? scope.properties[0]?.id ?? '')
  const [label, setLabel] = useState(unit?.label ?? '')
  const [description, setDescription] = useState(unit?.description ?? '')
  const [rent, setRent] = useState(unit ? unit.monthlyRent.toFixed(2) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  useFocusFirstInvalid(errors, formRef)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    const monthlyRent = parseAmount(rent)
    if (!Number.isFinite(monthlyRent)) {
      setErrors({ monthlyRent: 'Enter the monthly rent in pesos, for example 7500.00.' })
      return
    }
    setLoading(true)
    const result = unit
      ? await actions.updateUnit(unit.id, { label, description, monthlyRent })
      : await actions.addUnit({ propertyId, label, description, monthlyRent })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    toast.push({ title: unit ? `${result.data.label} updated` : `${result.data.label} added` })
    onDone()
  }

  return (
    <form ref={formRef} className="sheet form-sheet" onSubmit={onSubmit} noValidate aria-label={unit ? 'Edit unit' : 'Add unit'}>
      <div className="form-section">
        <h2 className="stub__title">{unit ? `Edit ${unit.label}` : 'Add a unit'}</h2>
        {formError ? <Banner tone="error">{formError}</Banner> : null}
        <div className="form-grid">
          <SelectField
            label="Property"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            disabled={Boolean(unit)}
            options={scope.properties.map((p) => ({ value: p.id, label: p.name }))}
            error={errors.propertyId}
          />
          <TextField label="Unit name" placeholder="Unit 2B" value={label} onChange={(e) => setLabel(e.target.value)} error={errors.label} />
          <MoneyField label="Monthly rent" value={rent} onChange={(e) => setRent(e.target.value)} error={errors.monthlyRent} />
          <TextAreaField
            className="span-2"
            label="Description"
            optional
            placeholder="Bedrooms, size, what is included"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </div>
        <div className="form-actions">
          <Button type="submit" variant="primary" loading={loading}>
            {unit ? 'Save unit' : 'Add unit'}
          </Button>
          <Button onClick={onDone}>Cancel</Button>
        </div>
      </div>
    </form>
  )
}

/* --------------------------------------------------------------- Properties */

function PropertiesTab() {
  const { db } = useApp()
  const scope = useLandlordScope()
  const [adding, setAdding] = useState(false)

  const columns: Column<Property>[] = [
    {
      key: 'name',
      header: 'Property',
      primary: true,
      render: (p) => (
        <>
          <span className="ledger__primary">{p.name}</span>
          <span className="ledger__sub">{p.address}</span>
        </>
      ),
    },
    { key: 'type', header: 'Type', render: (p) => p.type },
    {
      key: 'units',
      header: 'Units',
      numeric: true,
      render: (p) => db.units.filter((u) => u.propertyId === p.id && u.active).length,
    },
    {
      key: 'occupied',
      header: 'Occupied',
      numeric: true,
      render: (p) =>
        db.units.filter((u) => u.propertyId === p.id && u.active && activeAgreementForUnit(db, u.id)).length,
    },
  ]

  return (
    <div className="stack">
      {adding ? (
        <PropertyForm onDone={() => setAdding(false)} />
      ) : (
        <div className="toolbar toolbar--end">
          <Button variant="primary" icon={<Plus size={16} strokeWidth={2.25} aria-hidden="true" />} onClick={() => setAdding(true)}>
            Add property
          </Button>
        </div>
      )}
      {scope.properties.length === 0 ? (
        <EmptyState icon={<Building size={20} strokeWidth={2} />} title="No properties yet">
          Add the apartment building, dormitory or boarding house you manage. You can add units to it next.
        </EmptyState>
      ) : (
        <Ledger rows={scope.properties} columns={columns} getKey={(p) => p.id} caption="Properties" />
      )}
    </div>
  )
}

function PropertyForm({ onDone }: { onDone: () => void }) {
  const { actions } = useApp()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [type, setType] = useState<PropertyType>('Apartment')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  useFocusFirstInvalid(errors, formRef)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setFormError(null)
    setLoading(true)
    const result = await actions.addProperty({ name, address, type })
    setLoading(false)
    if (!result.ok) {
      setErrors(result.errors ?? {})
      setFormError(result.errors ? null : result.message)
      return
    }
    toast.push({ title: `${result.data.name} added`, body: 'Add its units next.' })
    onDone()
  }

  return (
    <form ref={formRef} className="sheet form-sheet" onSubmit={onSubmit} noValidate aria-label="Add property">
      <div className="form-section">
        <h2 className="stub__title">Add a property</h2>
        {formError ? <Banner tone="error">{formError}</Banner> : null}
        <div className="form-grid">
          <TextField label="Property name" placeholder="Sampaguita Apartments" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <SelectField
            label="Type"
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType)}
            options={PROPERTY_TYPES.map((t) => ({ value: t, label: t }))}
            error={errors.type}
          />
          <TextField
            className="span-2"
            label="Address"
            placeholder="Street, barangay, city"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            error={errors.address}
          />
        </div>
        <div className="form-actions">
          <Button type="submit" variant="primary" loading={loading}>
            Add property
          </Button>
          <Button onClick={onDone}>Cancel</Button>
        </div>
      </div>
    </form>
  )
}

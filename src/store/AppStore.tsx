/**
 * Prototype data layer.
 *
 * There is no backend. The whole "database" lives in React state, is saved to
 * localStorage so a refresh doesn't lose the demo, and can be reset to the seed.
 *
 * Every write goes through `actions`, which are async and return a result object,
 * exactly like calls to a real API would. When Supabase arrives, replace the
 * bodies of `actions` (and `authenticate`) and the screens keep working.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import * as accounts from '@/domain/accounts'
import * as announcements from '@/domain/announcements'
import * as billing from '@/domain/billing'
import * as maintenance from '@/domain/maintenance'
import * as rentals from '@/domain/rentals'
import { buildSeed } from '@/domain/seed'
import type {
  Account,
  Announcement,
  Bill,
  CommandResult,
  DB,
  MaintenanceRequest,
  Payment,
  Property,
  RentalAgreement,
  RequestStatus,
  Unit,
} from '@/domain/types'

const STORAGE_KEY = 'rentlink.prototype.v1'
const LATENCY_MS = 320

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; errors?: Record<string, string> }

interface Persisted {
  v: 1
  db: DB
  sessionAccountId: string | null
  selectedPropertyId: string
}

function loadPersisted(): Persisted | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Persisted
    if (parsed.v !== 1 || !Array.isArray(parsed.db?.accounts) || !parsed.db.counters) return null
    return parsed
  } catch {
    return null
  }
}

function savePersisted(value: Persisted) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    /* storage can be blocked (private window); the prototype still works in memory */
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** Entities looked up by id. */
export interface Index {
  account(id: string): Account | undefined
  property(id: string): Property | undefined
  unit(id: string): Unit | undefined
  agreement(id: string): RentalAgreement | undefined
  bill(id: string): Bill | undefined
  payment(id: string): Payment | undefined
  request(id: string): MaintenanceRequest | undefined
  announcement(id: string): Announcement | undefined
}

function buildIndex(db: DB): Index {
  const make = <T extends { id: string }>(list: T[]) => {
    const map = new Map(list.map((item) => [item.id, item]))
    return (id: string) => map.get(id)
  }
  return {
    account: make(db.accounts),
    property: make(db.properties),
    unit: make(db.units),
    agreement: make(db.agreements),
    bill: make(db.bills),
    payment: make(db.payments),
    request: make(db.requests),
    announcement: make(db.announcements),
  }
}

export type SignInResult = { ok: true; account: Account } | { ok: false; reason: 'invalid' | 'deactivated' }

export interface Actions {
  createAccount(input: accounts.AccountInput): Promise<ActionResult<Account>>
  updateAccount(id: string, patch: accounts.AccountPatch): Promise<ActionResult<Account>>
  setAccountActive(id: string, active: boolean): Promise<ActionResult<Account>>

  addProperty(input: rentals.PropertyInput): Promise<ActionResult<Property>>
  addUnit(input: rentals.UnitInput): Promise<ActionResult<Unit>>
  updateUnit(id: string, input: Omit<rentals.UnitInput, 'propertyId'>): Promise<ActionResult<Unit>>
  setUnitActive(id: string, active: boolean): Promise<ActionResult<Unit>>
  addTenant(tenant: rentals.TenantAccountInput, agreement: rentals.AgreementInput): Promise<ActionResult<RentalAgreement>>
  updateTenant(agreementId: string, input: rentals.TenantUpdate): Promise<ActionResult<RentalAgreement>>
  setAgreementActive(agreementId: string, active: boolean): Promise<ActionResult<RentalAgreement>>

  generateBill(input: billing.BillInput): Promise<ActionResult<Bill>>
  confirmPayment(input: billing.PaymentInput): Promise<ActionResult<Payment>>

  submitRequest(input: maintenance.RequestInput): Promise<ActionResult<MaintenanceRequest>>
  assignRequest(requestId: string, staffId: string): Promise<ActionResult<MaintenanceRequest>>
  updateRequestStatus(requestId: string, status: RequestStatus, note: string): Promise<ActionResult<MaintenanceRequest>>
  addRepairNote(requestId: string, note: string): Promise<ActionResult<MaintenanceRequest>>

  postAnnouncement(input: announcements.AnnouncementInput): Promise<ActionResult<Announcement>>
}

export interface AppContextValue {
  db: DB
  ix: Index
  /** The signed-in, active account, or null */
  me: Account | null
  /** Landlord scope: a property id or 'all' */
  selectedPropertyId: string
  setSelectedPropertyId(id: string): void
  signIn(email: string, password: string): Promise<SignInResult>
  register(input: accounts.AccountInput): Promise<ActionResult<Account>>
  signOut(): void
  resetDemo(): void
  actions: Actions
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadPersisted(), [])
  const [db, setDb] = useState<DB>(() => initial?.db ?? buildSeed())
  const [sessionAccountId, setSessionAccountId] = useState<string | null>(initial?.sessionAccountId ?? null)
  const [selectedPropertyId, setSelectedPropertyIdState] = useState<string>(initial?.selectedPropertyId ?? 'all')

  // The ref is the source of truth for commands so two quick actions never read stale data.
  const dbRef = useRef(db)
  const sessionRef = useRef(sessionAccountId)
  useEffect(() => {
    sessionRef.current = sessionAccountId
  }, [sessionAccountId])

  useEffect(() => {
    savePersisted({ v: 1, db, sessionAccountId, selectedPropertyId })
  }, [db, sessionAccountId, selectedPropertyId])

  const ix = useMemo(() => buildIndex(db), [db])
  const me = useMemo(
    () => db.accounts.find((a) => a.id === sessionAccountId && a.active) ?? null,
    [db, sessionAccountId],
  )

  const commit = useCallback((next: DB) => {
    dbRef.current = next
    setDb(next)
  }, [])

  const run = useCallback(
    async <T,>(command: (db: DB, actor: Account) => CommandResult<T>): Promise<ActionResult<T>> => {
      await sleep(LATENCY_MS)
      const actor = dbRef.current.accounts.find((a) => a.id === sessionRef.current && a.active)
      if (!actor) return { ok: false, message: 'Your session has ended. Please sign in again.' }
      const result = command(dbRef.current, actor)
      if (!result.ok) return result
      commit(result.db)
      return { ok: true, data: result.data }
    },
    [commit],
  )

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    await sleep(LATENCY_MS)
    const result = accounts.authenticate(dbRef.current, email, password)
    if (result.ok) {
      sessionRef.current = result.account.id
      setSessionAccountId(result.account.id)
    }
    return result
  }, [])

  const register = useCallback(
    async (input: accounts.AccountInput): Promise<ActionResult<Account>> => {
      await sleep(LATENCY_MS)
      const result = accounts.registerAccount(dbRef.current, input)
      if (!result.ok) return result
      commit(result.db)
      sessionRef.current = result.data.id
      setSessionAccountId(result.data.id)
      return { ok: true, data: result.data }
    },
    [commit],
  )

  const signOut = useCallback(() => {
    sessionRef.current = null
    setSessionAccountId(null)
  }, [])

  const resetDemo = useCallback(() => {
    const fresh = buildSeed()
    commit(fresh)
    sessionRef.current = null
    setSessionAccountId(null)
    setSelectedPropertyIdState('all')
  }, [commit])

  const setSelectedPropertyId = useCallback((id: string) => setSelectedPropertyIdState(id), [])

  const actions = useMemo<Actions>(
    () => ({
      createAccount: (input) => run((d, a) => accounts.createAccount(d, a, input)),
      updateAccount: (id, patch) => run((d, a) => accounts.updateAccount(d, a, id, patch)),
      setAccountActive: (id, active) => run((d, a) => accounts.setAccountActive(d, a, id, active)),

      addProperty: (input) => run((d, a) => rentals.addProperty(d, a, input)),
      addUnit: (input) => run((d, a) => rentals.addUnit(d, a, input)),
      updateUnit: (id, input) => run((d, a) => rentals.updateUnit(d, a, id, input)),
      setUnitActive: (id, active) => run((d, a) => rentals.setUnitActive(d, a, id, active)),
      addTenant: (tenant, agreement) => run((d, a) => rentals.addTenant(d, a, tenant, agreement)),
      updateTenant: (agreementId, input) => run((d, a) => rentals.updateTenant(d, a, agreementId, input)),
      setAgreementActive: (agreementId, active) => run((d, a) => rentals.setAgreementActive(d, a, agreementId, active)),

      generateBill: (input) => run((d, a) => billing.generateBill(d, a, input)),
      confirmPayment: (input) => run((d, a) => billing.confirmPayment(d, a, input)),

      submitRequest: (input) => run((d, a) => maintenance.submitRequest(d, a, input)),
      assignRequest: (requestId, staffId) => run((d, a) => maintenance.assignRequest(d, a, { requestId, staffId })),
      updateRequestStatus: (requestId, status, note) =>
        run((d, a) => maintenance.updateRequestStatus(d, a, { requestId, status, note })),
      addRepairNote: (requestId, note) => run((d, a) => maintenance.addRepairNote(d, a, { requestId, note })),

      postAnnouncement: (input) => run((d, a) => announcements.postAnnouncement(d, a, input)),
    }),
    [run],
  )

  const value = useMemo<AppContextValue>(
    () => ({ db, ix, me, selectedPropertyId, setSelectedPropertyId, signIn, register, signOut, resetDemo, actions }),
    [db, ix, me, selectedPropertyId, setSelectedPropertyId, signIn, register, signOut, resetDemo, actions],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

/** The signed-in account. Only call inside routes guarded by <RequireRole>. */
// eslint-disable-next-line react-refresh/only-export-components
export function useMe(): Account {
  const { me } = useApp()
  if (!me) throw new Error('useMe called while signed out')
  return me
}

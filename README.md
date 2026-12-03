# RentLink

**Online Rental Property Management and Maintenance Tracking System** — UI prototype.

A clickable, front-end-only prototype built from the RentLink SRS. There is **no backend**: all data is
synthetic, lives in the browser (saved to `localStorage`, resettable), and sign-in and access rules are
enforced on the client for demonstration only. The planned Supabase/PostgreSQL backend is not part of this
build; the front end is already hosted on Vercel (below).

Four roles are covered, following the updated Requirements Analysis: **Landlord / Property Manager**,
**Tenant**, **Maintenance Staff** and **System Admin**.

## Live demo

**https://rentlink-topaz.vercel.app** (sample data only; nothing is stored on a server).

Hosted on Vercel from this repository: every push to `main` redeploys automatically, using the build and
single-page-app rewrites in `vercel.json`. Share the address above. The per-deployment and per-branch URLs
that Vercel lists are behind Vercel sign-in. The GitHub repository is private; add teammates under
Settings → Collaborators.

## Install on iPhone or iPad

Open the live demo in Safari, tap **Share**, then **Add to Home Screen**. RentLink includes a web app
manifest and iOS home-screen icon. It opens as a standalone web app, but it does not include offline
caching.

Demo changes are stored in `localStorage` on that device. iOS keeps Home Screen web app storage separate
from Safari, so data created in Safari does not automatically appear in the installed app. Storage may
also be cleared by the user or the operating system; this prototype does not sync or back up demo data.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm test           # business-rule tests for the SRS (BR-01 to BR-11, AC-07, ...)
npm run lint
```

Needs Node 22.12 or newer (built and tested on Node 24). The interface needs a current browser: the styles use `light-dark()`, container queries and
`backdrop-filter` (Chrome and Edge 123+, Safari 17.5+, Firefox 120+). If styles ever look stale during `npm run dev` after
rapid edits, restart the dev server.

## Demo accounts

The sign-in screen has a **Prototype demo** panel on the right: pick a role and its details fill in.
All demo accounts share one password, `demo1234` (defined in `src/domain/seed.ts`).

| Role | Name | Email |
|---|---|---|
| Landlord / Property Manager | Maria Santos | `landlord@rentlink.test` |
| Tenant | Juan dela Cruz | `tenant@rentlink.test` |
| Maintenance Staff | Eddie Pascual | `staff@rentlink.test` |
| System Admin | Ricardo Villanueva | `admin@rentlink.test` |

Other seeded accounts (see `src/domain/seed.ts`): a second landlord (`roberto.lim@…`) to show that landlords
only reach their own properties, a second staff member (`jun.alvarez@…`) to reassign work to, a deactivated
staff account (`nestor.cruz@…`) to show BR-02, a registered-but-unlinked tenant (`liza.navarro@…`), and
nine more tenants. **Reset demo data** (account menu or sign-in page) restores everything.

Dates in the sample data are generated relative to today, so there is always a believable mix of Paid,
Unpaid and Overdue bills.

**Appearance:** the interface is Liquid Glass-style and follows your system's light or dark setting. Override it with
the Appearance toggle (sidebar, the phone's More menu, or the top right of the sign-in page); the choice is
remembered in your browser.

## A good demo path (about 3 minutes)

1. **Landlord** → Dashboard (Summary of Account) → *Bills waiting for payment* → open an Unpaid bill.
2. On the bill, fill in the confirmation form (method + reference) → **Confirm payment**. The form slips away,
   the green seal sets, a numbered receipt exists → **Open receipt** → Print.
3. Sign out → **Tenant** (Juan) → Dashboard shows the statement, how to pay, receipts, requests.
   **Report a concern** (three screens from the dashboard).
4. **Landlord** → Maintenance → open the new request → **Assign** to staff.
5. **Staff** → Assigned requests → update status, add a repair note, resolve it with a note.
6. **Tenant** → the request shows every update, who made it and when.
7. **Admin** → Accounts → create, deactivate, reactivate; try signing in as a deactivated account.

## Screens and the requirements they satisfy

Interface list from SRS section 6.1, plus the screens added by FR-11 to FR-13.

| Screen | Route | Roles | Requirements |
|---|---|---|---|
| Login | `/login` | all | FR-01, SR-01, UR-01, AC-01, BR-02 |
| Registration | `/register` | landlord, tenant | FR-01, BR-01 |
| Dashboard | `/landlord` `/tenant` `/staff` `/admin` | each role | FR-08, SR-04, AC-06 |
| Tenants & Units (tenants, units, properties) | `/landlord/rentals` | landlord | FR-02, SR-02, AC-02 |
| Add / edit tenant and rental agreement | `/landlord/rentals/tenants/…` | landlord | FR-02, SR-02, AC-02 |
| Billing list | `/landlord/billing` | landlord | FR-03, FR-04, AC-07 |
| Generate bill (with live statement preview) | `/landlord/billing/new` | landlord | FR-03, BR-04, AC-03 |
| Bill: statement and payment confirmation | `/landlord/billing/:id` | landlord | FR-04, FR-05, BR-05, BR-06, AC-04 |
| My bills, bill statement | `/tenant/bills` | tenant | SR-04, UR-04, AC-07 |
| Payment history ("Report page") | `/landlord/payments` `/tenant/payments` | landlord, tenant | FR-05, UR-04, AC-04 |
| Receipt (printable) | `…/receipts/:id` | landlord, tenant | FR-05, BR-06 |
| Maintenance list and request | `/landlord/maintenance` | landlord | FR-07, FR-12, BR-08, BR-09, AC-05 |
| Report a concern, my requests | `/tenant/maintenance` | tenant | FR-06, SR-05, UR-05, NFR-03, BR-10 |
| Assigned requests | `/staff/requests` | staff | FR-07, FR-13, BR-08 to BR-10 |
| Announcements | `/landlord/announcements` `/tenant/announcements` | landlord, tenant | FR-09, SR-06, UR-06, BR-11, AC-06 |
| Accounts | `/admin/accounts` | admin | FR-11, BR-01, BR-02 |

Cross-cutting: **FR-10 / BR-03** role- and record-level access (route guards plus per-record checks, "no access"
and "not available" screens), **NFR-08 / AC-08** layouts checked at 360px with no horizontal scrolling,
**NFR-07** modules for accounts, rentals, billing, maintenance and announcements in `src/domain/`.

## Business rules in code

All rules live in one place, `src/domain/`, as pure functions, and are covered by `src/domain/domain.test.ts`.
Highlights: bill status is **derived** (Unpaid / Paid / Overdue from the due date and today); confirming a
payment is the only thing that marks a bill Paid and creates the receipt; confirmed payments can't be edited
or confirmed twice; reassigning removes the previous staff member's access; only active staff can be
assigned; a failed sign-in never says which field was wrong; deactivated accounts are denied; the first admin
and your own account can't be deactivated.

## Project layout

```
src/
  domain/      types, rules and sample data. No React. One module per SRS area
               (accounts, rentals, billing, maintenance, announcements), tests alongside.
  store/       the mock "backend": React context holding the data, async actions, localStorage.
  features/    screens by feature: auth, dashboard, rentals, billing, payments, maintenance, announcements, admin.
  layout/      app shell, navigation, route guard, error pages.
  ui/          the design system's components (buttons, fields, chips, panes, ledger, tabs, dialogs, toasts, ...).
  styles/      design tokens and CSS (fonts, tokens, base, glass, ui, shell, panes, pages, print).
PRODUCT.md     who it is for and what it must and must not do.
DESIGN.md      the visual system ("The Clear Record": Liquid Glass in RentLink's ink and highlighter).
```

## Connecting a real backend later

The screens never touch data directly. They call `useApp().actions.*` (async, returns a result object, like
an API call) and read through the hooks in `src/store/scopes.ts`. To go live, replace the bodies of the
actions in `src/store/AppStore.tsx` and `authenticate` with Supabase calls, and turn the rules in
`src/domain/` into database constraints and row-level-security policies. `src/domain/types.ts` maps
one-to-one to the tables (accounts, properties, units, agreements, bills, payments, requests, announcements).
Passwords are stored in plain text in the mock data only because there is no backend; production must store
salted hashes (NFR-02).

## Decisions worth knowing

- The SRS PDF lists two account types; the updated Requirements Analysis lists four. The prototype covers all
  four, so nothing is missing whichever version is graded.
- Rent is paid outside RentLink. There is no pay button anywhere, no "send" or "remind", and receipts say they
  are generated from a landlord-confirmed payment. A payment that differs from the bill is allowed with a
  visible warning, because Version 1 has only Unpaid, Paid and Overdue (no partial status).
- Receipts are called "Payment receipt", not "Official Receipt", to avoid implying BIR validity.

## Fonts and licenses

Inter (SIL OFL 1.1, via `@fontsource-variable`, Latin subset only); Apple devices use San Francisco through the
system font stack. The peso sign comes from a tiny Work Sans subset (SIL OFL 1.1) in `src/assets/fonts/`, because
Inter's Latin subset has no ₱.

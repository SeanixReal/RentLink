# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Landlord / Property Manager** — the primary management user. Runs apartments, dormitories or boarding houses, mostly from a laptop or desktop. Keeps tenant, unit and rental-agreement records; issues monthly rent bills; confirms payments by hand after the money has changed hands outside the app; assigns maintenance work; posts property announcements. The job: keep one trustworthy record of who owes what, who has paid, and what is broken.

**Tenant** — rents one unit under one landlord at a time, mostly from a smartphone. Checks how much is due and when, sees which payments are confirmed, opens or prints receipts, reports maintenance concerns and follows them to resolution, reads property announcements. May be a first-time user with no help from the landlord or developers.

**Maintenance Staff** — handles repair requests the landlord assigns to them, and only those. Views assigned requests and unit details, updates status, records repair notes and the resolution.

**System Admin** — provisions and manages accounts and roles: creates and updates accounts, assigns roles, activates and deactivates users, views account summaries. The first admin is provisioned at setup.

Indirect stakeholders with no account in Version 1: the Property Owner (unless acting as the landlord) and any external Maintenance Service Provider the landlord relays repair details to.

## Product Purpose

RentLink is an online rental property management and maintenance tracking system. It gives landlords and tenants one place for rental profiles, rent bills, manually confirmed payments with digital receipts, maintenance requests, and property announcements. It replaces the paper receipts, chat messages and verbal agreements that rental transactions depend on today, so both parties can check the same accurate record at any time.

Success: any payment can be proven (what, when, how, who confirmed it); tenants can see what is due and what is overdue without asking; maintenance concerns stop getting forgotten because every request has a reference number, a status and an owner.

## Positioning

RentLink is a records-and-tracking system, not a payment processor. Money moves outside the app (cash, e-wallet, bank transfer) and the landlord's manual confirmation against a specific bill is the single event that marks it Paid and generates the receipt. Landlord and tenant read the same record, each through their own role.

## Operating Context

- Philippine apartments, dormitories and boarding houses. Amounts are in Philippine pesos (₱), billed monthly, one currency.
- Landlords work on laptop/desktop browsers; tenants and staff mostly on smartphones. Required to work on current Chrome, Edge, and Android/iOS mobile browsers at widths of 360px and above, with no horizontal scrolling or overlapping content.
- Needs an active internet connection; no offline mode.
- Target scale from the SRS: at least 10 properties, 100 tenant accounts, 1,000 payment records.
- Each tenant is assigned to one unit under one landlord at a time.
- Rent is collected outside the system: physical rent collection, money transfers, inspections and repairs all happen outside the application boundary.
- Planned production stack: React front end, Supabase/PostgreSQL, Vercel. This UI prototype is already hosted on Vercel; the Supabase backend is not part of this build.

## Capabilities and Constraints

**This build is UI only.** No backend. The prototype is clickable with mock data held in the browser (confirming a payment really turns the bill Paid and creates a receipt; a submitted request really appears for the landlord). Sign-in, roles and access rules are enforced client-side for demonstration only and must not be presented as real security.

**Fixed vocabulary (use exactly):**
- Bill status: **Unpaid**, **Paid**, **Overdue**. Overdue is computed: an unpaid bill past its due date. Paid once payment is confirmed.
- Maintenance status: **Pending**, **In Progress**, **Resolved**.
- Roles: System Admin, Landlord / Property Manager, Tenant, Maintenance Staff.

**Rules the UI must honour (SRS and Requirements Analysis, BR-01 to BR-11):**
- Public registration is Landlord and Tenant only. Admin and maintenance accounts are provisioned by the System Admin. Only active accounts can sign in; deactivated accounts are denied.
- A failed sign-in never reveals which field was wrong.
- Access follows account, role, property and assignment: admins manage accounts and roles; landlords reach their own properties; tenants their own records; staff only requests assigned to them.
- A rent bill needs a billing period, amount due, due date, and the correct tenant. A payment records date paid, amount, method and reference, and is confirmed manually by the landlord against a bill. Confirmed payment records are not editable.
- Every confirmed payment generates a digital receipt visible to the landlord and the tenant concerned.
- Landlords assign or reassign requests only within their own properties and only to active Maintenance Staff. Reassigning removes the previous staff member's access.
- Requests carry a reference number, date reported, title, description and status. Staff updates retain who updated and when, and every update is visible to the reporting tenant.
- Only landlords post announcements; only tenants linked to that property see them, with the date posted.
- A first-time tenant can submit a maintenance request in no more than three screens, unaided.

**Excluded from Version 1 (the UI must not imply them):** payment gateway or bank/e-wallet integration, IoT hardware, AI features, automated SMS/email reminders or notifications, accounting/tax/payroll, a native mobile app.

**Undecided:** UI language (English per the SRS; no Filipino localization decided). How long mock data persists in the browser.

## Brand Commitments

The name **RentLink** and the descriptor "Online Rental Property Management and Maintenance Tracking System". The user confirmed there is no existing logo, brand color, or Figma/wireframe design; the identity was open, and the prototype set one.

**Visual direction (user-pinned, 2026-10-02):** modern, in the style of Apple's Liquid Glass, replacing the first paper-statement look. The user also asked that a recognisable part of RentLink's identity carry through the change. Kept as brand commitments: the house-in-a-ticket-stub mark, the wordmark with "Link" on a yellow highlighter chip, the ink-navy and highlighter-yellow pair, and serial numbers (BL-, RC-, MR-) in a monospaced face. The system is documented in DESIGN.md.

## Evidence on Hand

- `RentLink_SRS.pdf`: SRS v1.0, September 14, 2026 (FR-01 to FR-10, NFR-01 to NFR-08, UR-01 to UR-06, SR-01 to SR-06, AC-01 to AC-08, and the UI screen list in section 6.1).
- `RentLink_Activity_Answers_Updated 1.docx`: the updated Requirements Analysis (four actors, FR-01 to FR-13, SR-07 to SR-09, BR-01 to BR-11, use-case list). This supersedes the PDF where they differ.
- `RentLink_System_Design_Proposal_Filled (1).docx`: planning worksheet (problem, scope, risks, priorities; most important feature is rent billing and payment records).
- Absent, and not to be fabricated as real: any actual landlord, tenant, property, payment or testimonial; any logo, photography or brand asset. All people, properties and transactions in the prototype are synthetic and should be labelled as demo data where a viewer could mistake them for real.

## Product Principles

1. **The record is the product.** Every figure, status and receipt traces to a landlord-confirmed action. The interface never suggests that money moves inside the app.
2. **One truth, two views.** Landlord and tenant read the same record. Each role sees only its own slice, and every state shows its date and who set it.
3. **The routine stays short.** The landlord's monthly loop (bill, confirm, receipt) and the tenant's two jobs (check what is due, report a problem) take as few screens and fields as possible.
4. **Version 1 stays small.** Nothing in the interface promises payments, reminders, or intelligence the SRS excludes.
5. **Say it the way the SRS says it.** Status names, role names and requirement vocabulary are used verbatim so every screen can be traced back to a requirement.

## Accessibility & Inclusion

Required by the SRS: every main screen readable and usable at 360px width without horizontal scrolling or overlapping content (AC-08), and a first-time tenant able to finish a maintenance request without assistance (NFR-03). Tenants may be on low-end phones and mobile data. No formal accessibility standard was specified; WCAG 2.2 AA is the working target and is an open decision for the user to confirm.

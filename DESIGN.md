---
name: RentLink
description: A statement of account that only the landlord's hand can settle. Printed statements, perforated stubs, and stamped receipts for rent in the Philippines.
colors:
  ink: "#15181F"
  ink-hover: "#2A2F3A"
  ink-soft: "#424857"
  ink-faint: "#6B7280"
  stock: "#FFFFFF"
  stock-tint: "#F5F6F8"
  desk: "#E8EAEE"
  rule: "#CDD1D8"
  rule-soft: "#E3E6EA"
  edge: "#B3B8C2"
  highlighter: "#FFE14D"
  highlighter-wash: "#FFF4B8"
  stamp-green: "#0E6B45"
  stamp-green-wash: "#E3F4EA"
  stamp-red: "#B3261E"
  stamp-red-wash: "#FBE7E5"
  stamp-blue: "#1D4FB8"
  stamp-blue-wash: "#E4ECFB"
  rail-text: "#E9EBEE"
  rail-soft: "#A9AFBB"
  rail-rule: "#2F3541"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  headline-sm:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.2
  title:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.3
  body:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  ui:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  meta:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.07em"
  tiny:
    fontFamily: "Atkinson Hyperlegible Next Variable, RL Peso, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.1
  serial:
    fontFamily: "Atkinson Hyperlegible Mono Variable, RL Peso, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  paper: "2px"
  stamp: "4px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.stock}"
    rounded: "{rounded.paper}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  button-secondary:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.paper}"
    padding: "0 16px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.stamp-red}"
    rounded: "{rounded.paper}"
    padding: "0 16px"
    height: "40px"
  stamp-paid:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.stamp-green}"
    rounded: "{rounded.paper}"
    padding: "2px 7px"
  stamp-overdue:
    backgroundColor: "{colors.stamp-red-wash}"
    textColor: "{colors.stamp-red}"
    rounded: "{rounded.paper}"
    padding: "2px 7px"
  stamp-unpaid:
    backgroundColor: "{colors.highlighter-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.paper}"
    padding: "2px 7px"
  stamp-progress:
    backgroundColor: "{colors.stamp-blue-wash}"
    textColor: "{colors.stamp-blue}"
    rounded: "{rounded.paper}"
    padding: "2px 7px"
  field-input:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.paper}"
    padding: "10px 12px"
    height: "44px"
---

# Design System: RentLink

## Overview

**Creative North Star: "The Tear-Off Statement"**

RentLink looks like the paper it replaces: a printed statement with a perforated payment stub, and the receipt that comes off it. The one decisive act in the product is the landlord confirming a payment, so the system gives that act the weight of a physical gesture: the stub tears away along its perforation, a PAID stamp lands with its date, and a numbered receipt exists. Everything else is quiet, standard application chrome that gets out of the way of the task.

The world is a two-ink print job on white stock. Blue-black ink does all the work: text, rules, boxes, primary actions. A single yellow highlighter marks whatever needs the reader's eye (the page they are on, the due date, an unpaid bill). Red, green and blue appear only as rubber-stamp inks for state. Corners are paper-square. Structure comes from ruled lines and boxed small-caps fields, the way forms and utility statements are laid out, not from cards, shadows or gradients.

The statement grammar (header band, boxed fields, tear line, stamp, serial number) is reserved for **documents**: a bill, a receipt, a maintenance ticket, a notice, and the landlord's Summary of Account. Lists, forms, navigation and settings stay plain and familiar. A landlord scanning forty rows should never feel they are looking at a costume. Two deliberate echoes sit outside documents: the navigation rail's notched tear-off edge, and the sign-in screen's "prototype demo" stub, which is torn off the sign-in sheet along a perforation.

**Key Characteristics:**
- Two inks plus one highlighter; stamp colors carry state, with one named exception (the pre-printed red receipt number).
- Boxed fields with small-caps labels above the value, joined into strips that wrap without gaps.
- Ruled ledger tables with right-aligned tabular amounts. Columns that add up are footed under a double rule: the Summary of Account, the Billing and Payment history tables, the accounts register.
- Serial numbers (BL-, RC-, MR-) always in the monospaced face and never broken across lines, wherever they appear.
- Stamps are signals. In long lists the default and finished states (Paid, Resolved, Active, Confirmed) are quiet text so only Unpaid, Overdue, Pending and In Progress carry a stamp.
- Documents only: tear line, large stamp, header band. Plain UI everywhere else.
- Paper-square 2px corners; depth from borders and stacked-sheet edges, not blur. A tenant's statement shows one extra sheet edge for each other open bill under it.

## Colors

A restrained neutral system (ink, white stock, cool desk grey) with one highlighter accent and three stamp inks reserved for state. The navigation rail is the second neutral layer: the ink itself, with its own light text tints.

### Primary
- **Highlighter Yellow** (#FFE14D): the single accent. Always a background behind ink text (the active navigation item, the due date on a statement, an Unpaid or Pending stamp, a selected segment, a tab's top edge). Never used as text color.
- **Highlighter Wash** (#FFF4B8): a paler fill for stamps, choice cards and soft attention banners.

### Neutral
- **Statement Ink** (#15181F): all primary text, rules that matter, box borders, primary buttons, document header bands and the navigation rail. **Ink Hover** (#2A2F3A) is its pressed-state lift.
- **Soft Ink** (#424857): secondary text and small-caps labels on any surface (7.6:1 on the desk).
- **Faint Ink** (#6B7280): placeholders and disabled text on white only; never on the desk or tinted fills.
- **Stock White** (#FFFFFF): documents, tables, forms, inputs.
- **Stock Tint** (#F5F6F8): table header bands, the stub region, quiet fills inside a sheet.
- **Desk Grey** (#E8EAEE): the application canvas behind the documents.
- **Rule Grey** (#CDD1D8) and **Soft Rule** (#E3E6EA): hairlines and row dividers.
- **Sheet Edge** (#B3B8C2): the visible edge of a sheet lying under another. Darker than a hairline so a stack of paper reads against the desk.
- **Rail Text** (#E9EBEE), **Rail Soft** (#A9AFBB), **Rail Rule** (#2F3541): text and dividers on the ink rail.

### Stamp inks (state only)
- **Paid Green** (#0E6B45) on **#E3F4EA**: Paid, Resolved, Confirmed, Active.
- **Overdue Red** (#B3261E) on **#FBE7E5**: Overdue, errors, destructive actions, the unread-work badge.
- **Progress Blue** (#1D4FB8) on **#E4ECFB**: In Progress, informational banners.
- Unpaid and Pending use ink on highlighter wash, not a fourth color.

### Named Rules
**The Highlighter Rule.** Yellow is a background behind ink text, never a text color, and covers at most one navigation item and a handful of marks per screen. If everything is highlighted, nothing is. The brand itself also wears it: the "Link" in the wordmark, the person-initials avatar and the first-run icon.

**The Stamp Ink Rule.** Green, red and blue exist to say state. Never use them for decoration, hover, or brand. Status is always icon plus word plus color; color alone never carries meaning. One exception is named and deliberate: the receipt number prints in stamp red, as the pre-printed serial does on a paper receipt book. Red count badges mean overdue work only; every other count badge is ink.

## Typography

**UI Font:** Atkinson Hyperlegible Next (variable), with the system sans as fallback.
**Serial / Reference Font:** Atkinson Hyperlegible Mono (variable).
**Peso sign:** neither Atkinson face contains ₱ (U+20B1), so a ₱-only subset of Work Sans (SIL Open Font License, about 1 KB) is declared as the `RL Peso` fallback family and sits second in both stacks.

**Character:** Atkinson Hyperlegible was drawn so that 0/O, 1/l/I and similar pairs cannot be confused, which is exactly what a record of amounts, dates and serial numbers needs, and it stays readable on small, low-end phones in daylight. One family carries headings, labels, tables and body; the monospace appears only for serials and references. Its zero is slashed: that is deliberate, not a rendering fault.

### Hierarchy
- **Display** (700, 2.25rem, 1.1): the amount due and amount outstanding. Tabular numerals; the peso sign and centavos shrink around the pesos.
- **Headline** (800, 1.75rem, 1.12): page titles on desktop (1.375rem on phones).
- **Headline small** (800, 1.375rem, 1.2): the wordmark, document names, the PAID stamp.
- **Title** (800, 1.125rem, 1.3): section headings and form-section headings.
- **Body** (400, 1rem, 1.5): prose and form values; prose capped near 68ch.
- **UI** (400 to 700, 0.875rem): dense tables, buttons, navigation.
- **Meta** (400, 0.8125rem): sub-lines under table values, hints.
- **Label** (700, 0.75rem, 0.07em, uppercase): the small-caps label above every boxed field and table column, status stamps, document bands.
- **Tiny** (700, 0.6875rem): phone tab-bar labels and the date inside the PAID stamp.
- **Serial** (mono, 500, 0.875rem): BL-, RC- and MR- numbers and payment references.

### Named Rules
**The Tabular Rule.** Every peso amount uses tabular numerals and the real ₱ sign, never the letters PHP, so columns of money line up on the right.

**The Fixed Scale Rule.** Product type is a fixed rem scale (ratio roughly 1.125 to 1.25). No fluid clamp sizing.

**The One Kicker Rule.** The small-caps eyebrow above a page title names a *document* (Statement of account, Bill, Receipt, Maintenance request, New bill). List and management pages have no eyebrow, because it would only repeat the title.

## Layout

Operate surface. A fixed 248px navigation rail on the left in Statement Ink, the desk to its right with documents placed on it. Content is a single column up to about 1120px, with two-column splits only where a document needs its stub, a form needs its live preview, or a dashboard pairs two lists. Spacing is a 4px base (4, 8, 12, 16, 24, 32, 48).

Every document page opens with a **document header**: an optional small-caps eyebrow naming the document type, the page title, a one-line meta, and the primary action on the right.

Responsive behavior is structural, from 360px up. Under 860px the rail becomes an ink top bar with a bottom tab bar for the role's main destinations (the rest, and the account actions, sit in a "More" sheet), and a landlord's property switcher moves into the page. Ledger tables adapt to the width of their own container, not the window: below about 880px they drop their low-priority columns, and below about 640px each row becomes a stacked statement line (label and value pairs). Boxed-field strips wrap with flex so a short last row stretches to fill. Nothing scrolls horizontally.

## Elevation & Depth

Flat by default. Documents sit on the desk with a 1px rule border and a stacked-sheet edge (two thin offset lines beneath, like duplicate copies under the top sheet). Overlays (confirm dialog, toasts, the phone menu sheet) are the only elements with a soft shadow, and they also carry a 1px ink border.

### Shadow Vocabulary
- **Stacked Sheets** (`box-shadow: 0 1px 0 #B3B8C2, 0 3px 0 -1px #FFFFFF, 0 4px 0 -1px #B3B8C2`): bill statements, request tickets, notices, the summary. A statement with other open bills under it adds one more pair of layers per bill (up to three). The receipt uses the same edge as a drop shadow.
- **Overlay** (`box-shadow: 0 12px 32px rgb(21 24 31 / 0.18)`): dialogs and toasts only.

### Named Rules
**The Flat-By-Default Rule.** Lists, forms and navigation have no shadow. Depth appears only on documents and overlays.

## Shapes

Paper-square: one 2px corner radius on boxes, inputs, buttons, stamps and sheets. Two exceptions earn their place: the person-initials avatar is a circle, and the large PAID date stamp uses 4px corners, like a rubber stamp's slightly softened edge. Borders are 1px hairlines; boxed fields, inputs and the segmented control use 1.5px ink. The perforation is a dashed rule with semicircular notches cut into both edges. The navigation rail's right edge is notched like a tear-off edge. The receipt's top and bottom are a row of paper teeth.

## Components

### Buttons
- **Shape:** paper-square (2px), 40px minimum height (44px on touch widths), bold label, icon optional.
- **Primary:** Statement Ink fill, white text. One per view.
- **Secondary:** white fill, 1.5px ink border, ink text. The default for row actions.
- **Ghost:** no fill, underlined text, for low-emphasis actions. **Danger ghost:** the same in red, for destructive actions repeated down a list.
- **Danger:** white fill, red border and text, only inside a confirm dialog or on a detail page.
- **Hover / Active / Focus / Loading:** hover lifts to a slightly lighter ink (or stock tint); active nudges down 1px; focus is a 3px ink outline offset 2px (yellow on the ink rail); loading shows a spinner, keeps the button's width and blocks repeat clicks.

### Stamps (status)
- **Style:** 1.5px border, uppercase 0.75rem bold, 0.07em tracking, 2px corners, icon plus word. Unpaid/Pending ink on highlighter wash; Overdue red on red wash; Paid/Resolved/Active green on white; In Progress blue on blue wash; Deactivated dashed grey.
- **Large stamp (documents only):** the PAID stamp with its date, rotated about -5 degrees, multiplied into the paper, with slightly roughened edges. Never used in lists.

### Boxed fields
- A small-caps label above a value inside a 1.5px ink box, joined into a strip with ink dividers. The Amount Due box is the widest and uses the display size; the due date takes the highlighter while the bill is open.

### Ledger tables
- Header row in stock tint with small-caps labels and an ink rule beneath; 1px soft rules between rows; amounts right-aligned and tabular; actions in the last column. Sub-lines under a value use the meta size. Footer totals sit under a double rule.

### Dotted-leader summary
- Label, dotted leader, value; a long value wraps inside its own share of the line rather than running into the label. Used for the landlord's Summary of Account, the tenant's stub and the receipt. A column of leader lines can **foot**: the Summary's "Owed by tenants" adds Unpaid and Overdue, then a double rule, then Amount outstanding in the display size as the total line. There is no separate hero number.

### Inputs / Fields
- **Style:** small-caps label above, 1.5px ink border, white fill, 2px corners, 44px height; optional fields say "Optional" rather than marking required ones.
- **Focus:** 3px ink outline offset 2px.
- **Error:** red border, red message with icon below, announced to assistive tech, focus moved to the first invalid field.
- **Disabled / read-only:** stock tint fill, soft ink text.

### Navigation
- Ink rail with white text, 1.75px icon strokes, wordmark at the top, role label and property switcher below it, count badges (red for overdue). The current item carries a highlighter mark behind its icon and label with ink text. Phone: ink top bar plus a bottom tab bar with the same highlighter mark behind the active icon.

### Segmented filters and tabs
- Segmented: boxed, joined buttons; the selected one fills with the highlighter; counts follow the label. A radio-backed variant draws a single choice (the payment method) the same way. Tabs: folder-style, the selected tab has the highlighter on its top edge and joins the page below.

### Plain lists
- `rows`: a 1.5px ink rule on top, soft rules between entries, title in bold, sub-lines in meta size, a stamp or date at the right. Used for open requests, activity, notices on the tenant dashboard and the staff queue. No cards.

### Tally
- Counts beside their stamps in one line (the staff home: Pending, In Progress, Resolved), with the exact SRS status names.

### Banners, toasts, dialogs, empty states
- Banners are full 1.5px bordered boxes on a tinted wash with an icon (no side stripes). Toasts are ink bars with a highlighter icon, bottom right (above the tab bar on phones). Dialogs are the native `<dialog>`, used only to confirm destructive or hard-to-undo actions. Empty states say what belongs there and what to do next, with numbered steps on first run.

### Statement and Stub (signature component)
A bill rendered as a printed statement: an ink header band (property, "Statement of account", bill number in mono), the billed-to block and status stamp, a strip of boxed fields (billing period, issued, due date, amount due), then a perforated tear line with a scissors mark and the **stub** beneath it. In a narrow strip the Amount Due box comes first. For the landlord the stub is the confirmation form: it repeats the bill number and amount, then date paid, amount received, payment method as joined check-boxes with nothing pre-selected (the method goes into a record that can't be edited), and a reference. For the tenant the stub is the how-to-pay note, then the payment summary once paid. Confirming plays the one signature motion (about 0.6s): the stub separates along the perforation (260ms), the PAID stamp lands with its date, and the receipt summary takes its place (320ms). On a wide statement the PAID stamp is larger and pressed across the edge above the boxed fields. Reduced motion shows the result without the movement.

### Receipt slip
A narrow slip with paper-tooth edges. The landlord's property is the letterhead and the slip says whose copy it is (Landlord's or Tenant's copy); RentLink appears only as the recorder in the footer. The receipt number is in red mono, then dotted-leader lines, the amount in numerals and in words, and a PAID date stamp overlapping the total box (below it, on a phone, so it never covers a word). Printing hides all application chrome.

### Activity log (request timeline)
A ruled logbook, newest first: date and time in mono on the left, a small ink square per entry (a highlighter check for Resolved), who did it, and any repair note in a tinted box. Visible to the tenant.

## Do's and Don'ts

### Do:
- **Do** keep the perforation, stamp and header-band grammar on documents (bills, receipts, tickets, notices, the summary) and plain, standard UI everywhere else.
- **Do** show every serial number (BL-, RC-, MR-) in the monospaced face and keep it visible on its document.
- **Do** pair every status color with an icon and the status word.
- **Do** use the real ₱ sign with tabular numerals, right-aligned in ledgers.
- **Do** make repeated row actions secondary or ghost; reserve the ink primary button for one action per view.
- **Do** keep motion between 150 and 250ms, except the one tear-and-stamp sequence (about 600ms), and remove it entirely under reduced motion.
- **Do** let long lists show only the exceptions: quiet text for Paid, Resolved, Active and Confirmed; stamps for the states that need a look.

### Don't:
- **Don't** use rounded cards, soft drop shadows, gradients, or glass; the category's blue KPI-tile dashboard is the look this system refuses.
- **Don't** use highlighter yellow as text color, or let it fill more than a mark or a single navigation item.
- **Don't** use stamp colors for decoration or hover.
- **Don't** imply that the app sends anything (no "email this bill", "notify tenant", "remind"), moves money, or verifies a payment on its own. The landlord's confirmation is the only record.
- **Don't** put the large stamp, rotation or a tear line on lists, forms or navigation. (The rail's notched edge and the sign-in demo stub are the only two echoes, and they are not to be copied elsewhere.)
- **Don't** put an eyebrow over a list page's title, or over every section.
- **Don't** pre-select a value that will be written into an uneditable record.

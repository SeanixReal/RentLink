---
name: RentLink
description: One pane that landlord and tenant both look through. Liquid glass over a soft colour field, in RentLink's own ink-navy and highlighter yellow.
colors:
  ink: "#141A2B"
  ink-2: "#3A4563"
  ink-3: "#55607A"
  ink-on-dark: "#F4F6FC"
  ink-2-on-dark: "rgb(232 236 252 / 0.78)"
  ink-3-on-dark: "rgb(232 236 252 / 0.66)"
  highlighter: "#FFE14D"
  highlighter-deep: "#FFD21F"
  field: "#E8EBF3"
  field-on-dark: "#090D18"
  glass: "rgb(255 255 255 / 0.66)"
  glass-thick: "rgb(255 255 255 / 0.8)"
  glass-thin: "rgb(255 255 255 / 0.4)"
  glass-on-dark: "rgb(28 35 62 / 0.62)"
  glass-thick-on-dark: "rgb(22 28 50 / 0.8)"
  glass-thin-on-dark: "rgb(255 255 255 / 0.07)"
  paid-green: "#0F6B3F"
  paid-green-on-dark: "#7FE3A6"
  overdue-red: "#B3261E"
  overdue-red-on-dark: "#FF9A92"
  progress-blue: "#1D4FB8"
  progress-blue-on-dark: "#A9C4FF"
  seal-green: "#13884B"
  seal-green-deep: "#0B6A38"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.016em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.006em"
  display-phone:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  wordmark:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
  tab-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.1
  ui:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.1
  meta:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'RL Peso', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
  serial:
    fontFamily: "ui-monospace, 'SF Mono', 'Cascadia Mono', 'Roboto Mono', Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  xl: "32px"
  sidebar: "30px"
  lg: "26px"
  track: "22px"
  md: "18px"
  nav: "16px"
  field: "14px"
  sm: "12px"
  chip: "9px"
  xs: "8px"
  pill: "999px"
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
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  button-primary-on-dark:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.glass-thin}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  chip-overdue:
    backgroundColor: "rgb(255 59 48 / 0.14)"
    textColor: "{colors.overdue-red}"
    rounded: "{rounded.pill}"
    padding: "0 10px 0 8px"
    height: "24px"
  chip-unpaid:
    backgroundColor: "rgb(255 225 77 / 0.5)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 10px 0 8px"
    height: "24px"
  pane:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  field-input:
    backgroundColor: "rgb(255 255 255 / 0.82)"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "11px 14px"
    height: "46px"
  paid-seal:
    backgroundColor: "{colors.seal-green}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "6px 16px 6px 7px"
---

# Design System: RentLink

## Overview

**Creative North Star: "The Clear Record"**

RentLink is one pane that landlord and tenant both look through. The product's whole promise is that both sides read the same accurate record, so the interface is made of glass: translucent panes that float over a soft colour field, with the field showing through. The single decisive act in the product, the landlord confirming a payment, is the one moment the glass changes state: the bill's pane sets a green seal and a numbered receipt exists.

The look is Apple's Liquid Glass, built for the web and kept to RentLink's own identity. Panes carry a luminous 1px rim that catches light at opposite corners, a soft sheen from the top and long soft offset shadows. Navigation floats: a glass sidebar beside the content on wide screens, a glass top bar and tab bar on phones, with the page scrolling underneath so the blur is doing real work. Controls are capsules. Corners are concentric, so a tile inside a pane curves with the pane. Dark and light are both first class and follow the system, with a manual toggle.

The brand survives the change of material. RentLink's ink-navy and its highlighter yellow are still the two colours that matter: ink is text, the primary action and the logo's stub; the highlighter marks whatever is current or needs an eye (the "Link" in the wordmark, the sliding selection in every nav and filter, the due date, Unpaid and Pending). The house-in-a-ticket-stub mark is still the logo, now a piece of ink glass. Serial numbers (BL-, RC-, MR-) stay in a monospaced face.

**Key Characteristics:**
- Glass panes over a smooth colour field; the field is static and soft so content panes need no blur.
- Blur only on floating layers that overlay scrolling content (top bar, tab bar, dialogs, sheets, toasts) and on the statement over its stack.
- One sliding yellow "thumb" behind the current item of the sidebar, tab bar, segmented controls, tab lists and theme toggle.
- Ink and highlighter as the brand pair; green, red and blue only to say state.
- Capsule controls, concentric radii (32, 26, 18, 12), squircle icon tiles.
- Light and dark from one set of tokens (`light-dark()`), each role's page tinted with its own hue.
- Inter, with San Francisco first on Apple devices; tabular numerals and the real ₱ sign for money.

## Colors

A restrained neutral system (ink, translucent white or night glass) with the highlighter as the single accent and three state colours. The colour field behind the glass supplies the atmosphere; the UI itself stays quiet.

### Primary
- **Statement Ink** (#141A2B): all primary text in light mode, the primary button (as a navy glass gradient from #2D3A5F to #141A2B), the logo's stub. In dark mode text becomes **Ink on Dark** (#F4F6FC).
- **Highlighter Yellow** (#FFE14D, deeper #FFD21F): the brand accent, always a background behind ink text: the "Link" chip, the sliding thumb, `mark` swipes on due dates and "Unassigned", Unpaid and Pending chips (as a wash), the first-run icon, the "Prototype demo" tag. In dark mode it is also the primary button (gradient #FFEB7A to #FFD52E, ink text) and the focus ring.

### Neutral
- **Secondary Ink** (#3A4563; on dark rgb(232 236 252 / 0.78)): secondary text, tinted from the ink hue rather than grey.
- **Tertiary Ink** (#55607A; on dark rgb(232 236 252 / 0.66)): meta lines, placeholders, column headers. Measured at 4.5:1 or better on every glass surface it sits on.
- **The Field** (#E8EBF3 light, #090D18 dark): the base under the colour field, with four soft radial blooms. Each role shifts the hues: landlord blue and violet, tenant teal and sky, staff peach and rose, admin indigo and violet; the yellow bloom stays in all.
- **Glass** in four densities: thin (white 40%, for controls), regular (66%, panes and lists), thick (80%, statements, forms, dialogs, receipts) and clear (76% light, 80% dark, the sign-in panes over their spheres). Night glass is rgb(28 35 62 / 0.62), thick rgb(22 28 50 / 0.8), thin white 7%.
- **Hairline** (ink at 10% light, white at 10% dark): the only divider.

### State (text colour on a translucent wash of itself, always with an icon and the word)
- **Paid Green** (#0F6B3F; dark #7FE3A6): Paid, Resolved, Confirmed, Active.
- **Overdue Red** (#B3261E; dark #FF9A92): Overdue, errors, destructive actions, the overdue badge.
- **Progress Blue** (#1D4FB8; dark #A9C4FF): In Progress, information, links.
- **Seal Green** (#13884B to #0B6A38): the one solid green, reserved for the PAID seal, with white text at 4.5:1 or better.

### Named Rules
**The Highlighter Rule.** Yellow is a background behind ink text, never a text colour on light. It marks the current place (one thumb per control), the thing that needs an eye (a due date, an unassigned request) and the brand ("Link"). If everything is highlighted, nothing is. The one exception is dark mode, where yellow is also the primary button and the focus ring, because it is the brightest thing on a dark field.

**The Legibility Floor Rule.** Text on glass keeps 4.5:1 against the pixels actually behind it, not the nominal fill. Reading surfaces use thick glass; secondary text is tinted from the ink hue; a pixel-sampled audit (text hidden, background measured) runs over every screen in both schemes. Reduced transparency, increased contrast, forced colours and missing backdrop-filter all fall back to solid surfaces.

**The Field Rule.** The colour field is smooth and static. Sharp spheres of colour appear in exactly one place, behind the sign-in panes, where the glass is meant to be seen working.

## Typography

**UI Font:** San Francisco on Apple devices (`-apple-system`), otherwise Inter (variable, SIL Open Font License), with `RL Peso` as the fallback for the peso sign.
**Serial / Reference Font:** the system monospace (`ui-monospace`, SF Mono, Cascadia Mono, Consolas).
**Peso sign:** Inter's Latin subset has no ₱ (U+20B1) and its Latin Extended file costs about 85 KB, so a ₱-only subset of Work Sans (about 1 KB, SIL OFL) is declared as `RL Peso` and sits third in the stack.

**Character:** One humanist-grotesque family does everything, as SF does in Apple's own apps: large titles are bold and tightly tracked, body is plain, labels are semibold sentence case. Weight and size carry hierarchy; there is no uppercase tracking and no display face.

### Hierarchy
- **Display** (700, 3rem, 1.05, -0.035em; 2.5rem on phones): the amount due, the amount received, the footed total. Tabular numerals; the sign and centavos shrink around the pesos.
- **Headline** (700, 2.125rem, 1.1, -0.03em; 1.5rem on phones): page titles.
- **Title** (650, 1.25rem, -0.016em): section headings, dialog titles, empty-state titles.
- **Head** (650, 1.0625rem): pane titles and group titles.
- **Body** (400, 1rem, 1.5): prose and form values; prose capped near 68ch.
- **UI** (600, 0.9375rem): buttons, navigation, table cells, row titles.
- **Meta** (600 for labels, 400 for sub-lines, 0.8125rem): field labels, fact labels, sub-lines.
- **Caption** (600, 0.75rem): chips, badges, serial chips.
- **Serial** (mono, 600, 0.75rem to 0.9375rem): BL-, RC- and MR- numbers and payment references, always one line.

### Named Rules
**The Tabular Rule.** Every peso amount uses tabular numerals and the real ₱ sign, never the letters PHP, so columns of money line up on the right.

**The Fixed Scale Rule.** Product type is a fixed rem scale. No fluid clamp sizing.

**The Sentence Case Rule.** Labels, column headers and chips are sentence case. Uppercase tracked small caps belong to the paper design this replaced.

## Layout

An Operate surface on a colour field. From 1024px the navigation is a floating glass sidebar (272px, 256px between 1024 and 1279) inset 16px from the window, and the content is a single column up to 1120px beside it. Below 1024px the sidebar becomes a floating glass top bar (logo and account) and a floating glass tab bar (up to five destinations, the rest and the account actions in a "More" sheet), and the page scrolls under both. Spacing is a 4px base (4, 8, 12, 16, 24, 32, 48, 64).

Every page opens with a header: an optional plain eyebrow naming the record, a large title, a one-line meta and the page's actions. A back link is a small glass pill.

Ledger tables adapt to the width of their own container, not the window: columns drop by priority below about 1060px and 860px, and below 640px every row becomes a stacked card of label and value pairs. Fact tiles wrap with flex so a short last row stretches to fill. Nothing scrolls horizontally from 360px up; a table that ever overflows scrolls inside its own pane rather than clipping.

A route change fades the page content up by 8px over 420ms. Reduced motion shows the result without the movement.

## Elevation & Depth

Depth is made of three things: translucency, a rim of light and a soft shadow with an offset. A pane is a translucent fill with a sheen fading down from the top edge, a 1px rim drawn as a gradient (bright at the top-left and bottom-right corners, almost clear between) and a shadow that sits below it. There is no zero-offset glow.

### Shadow Vocabulary
- **Pane** (`box-shadow: 0 0 0 1px var(--hairline), 0 1px 1px, 0 8px 20px -6px, 0 24px 48px -20px`, tinted ink-blue in light, black in dark): panes, lists, ledgers, empty states.
- **Float** (`0 0 0 1px var(--hairline), 0 2px 3px, 0 14px 30px -8px, 0 34px 64px -24px`): the sidebar, top bar, tab bar, dialogs, sheets and toasts.
- **Control** (`0 0 0 1px ring, inset 0 1px 0 highlight, 0 1px 2px, 0 6px 12px -6px`): capsule buttons.

### Named Rules
**The Layer Rule.** Glass belongs to the layer that floats above content: navigation, panes, overlays. Glass is never nested in glass: inside a pane there are hairlines and inset fills (a fact tile, a well), not more panes.

**The Blur Budget Rule.** `backdrop-filter` only where something scrolls or stacks underneath: the top bar, tab bar, dialogs, sheets, toasts, the statement over its stack layers and the sign-in panes over their spheres. Content panes get translucency without blur; on a smooth field the two look the same and the second is far cheaper on a low-end phone.

## Shapes

Concentric and rounded. Radii step 32 (hero panes, the sidebar at 30), 26 (panes, lists, ledgers), 18 (fact tiles, wells, banners, choice cards, demo tiles), 14 (fields), 12 (small insets), 8 (the highlighter swipe), and a full capsule for every control, chip, thumb and bar. A tile inside a pane curves with the pane. Icon tiles are squircles (48px at 16px radius). The logo's stub keeps its notched sides. The sliding thumb takes the radius of whatever it sits in: a capsule, 16px in the sidebar, 18px in a wrapped segmented control on a phone.

## Components

### Buttons
- **Shape:** capsule, 40px minimum height (44px on touch widths, 32px small), semibold label, icon optional.
- **Primary:** ink glass in light mode (gradient #2D3A5F to #141A2B, white text, a bright top edge, a coloured offset shadow); the highlighter in dark mode (ink text). One per view.
- **Secondary:** thin glass with a 1px ring and a bright top edge, ink text. The default for row actions.
- **Ghost:** no fill, secondary ink, glass on hover. **Danger:** secondary with red text, red wash on hover.
- **Hover / Active / Focus / Loading:** hover lifts the fill and brings up a soft highlight under the pointer (fine pointers only); active scales to 97%; focus is a 3px outline offset 2px (ink in light, yellow in dark); loading shows a spinner, keeps the width and blocks repeat clicks.

### Chips (status)
- **Style:** capsule, 24px, caption weight, a translucent wash of the state colour with a 1px ring of the same, icon plus word. Unpaid and Pending wear the highlighter wash with ink text.
- **Quiet statuses:** in long lists the default or finished states (Paid, Resolved, Active, Confirmed) are plain green text with a check, so only Unpaid, Overdue, Pending and In Progress carry a chip.

### Fields
- **Style:** 46px tall, 14px radius, near-white translucent fill, a 1px border at 3:1 against its surround (ink-blue at 62% in light), label above in sentence case. Optional fields say "Optional".
- **Focus:** the global 3px outline. **Error:** red border and red inset ring, red message with an icon below, announced to assistive tech, focus moved to the first invalid field.
- **Disabled / read-only:** well fill, secondary ink.
- **Choice cards (radio):** 18px radius tiles; the chosen one takes the highlighter wash and a 2px ink ring.

### Segmented controls and tab lists
- One glass track (capsule, 4px padding) holding semibold items; the yellow thumb slides to the chosen one (240ms), measured from the real item so it also works when the control wraps into two rows on a phone. Counts follow the label. A radio-backed variant draws a single choice, fills the row on wide screens and keeps nothing chosen until the user chooses.

### Panes, lists and ledgers
- **Pane:** regular or thick glass, 26px radius, 24px padding (16px on phones). A pane head is one small line: what the record is, and its serial number as a mono capsule.
- **Lists (`rows`):** an inset grouped list in one pane, hairlines between rows, a disclosure chevron on rows that open something.
- **Ledgers:** one pane, column headers in tertiary ink and sentence case, hairline rows with a soft hover, amounts right-aligned and tabular, row actions in the last column, a footed total on a tinted row.
- **Lines:** a label and its value on one line, hairline between; the footed total uses the display size and drops under its label when narrow.

### Navigation
- **Sidebar:** logo and role chip, the landlord's property switcher, links with 44px rows, count badges (red for overdue work only), then the prototype note, the account, the appearance toggle and Sign out / Reset demo. The current link sits on the sliding yellow thumb with ink text.
- **Top bar and tab bar (below 1024px):** capsules of glass inset 12px from the edges, content blurred beneath them. The tab bar shows icon and label for each destination with the thumb under the current one.

### Statement and seal (signature component)
A bill as a statement of account: a pane head with the property and the bill number, the billed-to block, the amount due as the display figure with its state at the right (a chip, or the green seal once paid), inset fact tiles (billing period, issued, due date with the highlighter swipe), then the **well**: a recessed region with the landlord's confirmation form or the tenant's how-to-pay note. When a tenant has other open bills, up to three more panes of glass show beneath the top one, each a little narrower and lower. Confirming a payment is the one authored motion: the well leaves (260ms), the seal sets with a firm settle and a ring that fades outward (520ms), and the receipt summary takes the well's place. Reduced motion shows the result.

### Receipt pass
A narrow pass (460px) in thick glass: the landlord's property as the letterhead on a warm highlighter wash, the receipt number in a mono chip, the lines of the payment, the amount received with the seal stamped beside its label, the amount in words, and a footer that names who confirmed it and says RentLink only recorded it. Printing turns it into a plain white sheet with a fine rule.

### Overlays
- **Dialog:** thick glass, 26px radius, centred, over a dimmed and blurred page; used only to confirm hard-to-undo actions. **Sheet:** the same glass rising from the bottom with a grabber (the phone's More menu).
- **Toast:** thick glass, 18px radius, a tinted icon disc, bottom right (above the tab bar on phones).
- **Banner:** a translucent wash of its tone with a 1px ring and an icon; warnings use a lighter highlighter wash.

### Timeline, avatar and logo
- **Activity log:** a connected timeline: a dot per entry joined by a hairline, the date and time at the left, who did it, any repair note in an inset tile; Resolved gets a green check disc.
- **Avatar:** initials on a tinted glass disc, the tint chosen from the name.
- **Logo:** the house in a notched ticket stub, now ink glass with a sheen and a rim, with the highlighter bar beneath; the wordmark sets "Link" on a yellow glass chip.

## Do's and Don'ts

### Do:
- **Do** keep the highlighter to marks, selection and the brand, and ink for text and the primary action.
- **Do** use thick glass wherever people read or type, thin glass for controls, and measure contrast against the pixels behind the text.
- **Do** keep blur to floating layers and give every glass surface a solid fallback.
- **Do** pair every state colour with an icon and the word.
- **Do** show every serial number (BL-, RC-, MR-) in the monospaced face and keep it on one line.
- **Do** use the real ₱ sign with tabular numerals, right-aligned in ledgers.
- **Do** keep motion to 150 to 520ms with an exponential ease-out and no overshoot, the thumb's glide and the seal's settle being the only flourishes, and remove them under reduced motion.
- **Do** let long lists show only the exceptions: quiet text for Paid, Resolved, Active and Confirmed; chips for the states that need a look.

### Don't:
- **Don't** put glass inside glass, add a card inside a pane, or blur content panes that sit on the smooth field.
- **Don't** use yellow as a text colour on light surfaces, or let a screen carry more than a handful of marks.
- **Don't** use gradient text, uppercase tracked labels, side-stripe borders or zero-offset glows.
- **Don't** imply that the app sends anything (no "email this bill", "notify tenant", "remind"), moves money, or verifies a payment on its own. The landlord's confirmation is the only record.
- **Don't** put the seal on lists, forms or navigation; it belongs to a paid bill and its receipt.
- **Don't** pre-select a value that will be written into an uneditable record.
- **Don't** reintroduce the paper design: perforations, rubber stamps, double rules, dotted leaders, 2px corners.

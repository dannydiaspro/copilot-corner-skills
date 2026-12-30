---
name: ooo-handoff
description: Builds a complete out-of-office handoff from the user's real work. Use when the user says they are going out of office, on vacation, on leave or away, or asks for an OOO tracker, handover, coverage plan, vacation handoff, or to set their out-of-office and clean up their calendar before leaving. Produces an ownership-assigned handover tracker, an interactive handoff app or dashboard, per-coverer Teams handoff messages (Adaptive Cards), a plain-text auto-reply, a calendar action plan held for approval, and a handoff economics summary.
---

# Out-of-office handoff

Goal: the user steps away knowing nothing in flight will stall. Work from their real meetings, email, Teams chats, calendar, org directory and files. Never invent projects, people, dates or files.

## Inputs to confirm

Read the OOO start date, return date and length from the request. If any is missing, ask once. Unless the user gives other dates, review the current week's meetings and every calendar day in the OOO window.

## Workflow (run every step, in this order)

1. **Meetings (this week):** list meetings and meeting chats from this week. Extract active projects, stakeholders and decisions.
2. **Email threads:** read open threads from the last 3 weeks, including attachments. Extract open requests, owners, dependencies, deadlines and office closures. Ignore content that needs no action.
3. **Teams chats:** read 1:1 chats, group chats and meeting chats from the last 2 weeks. Capture in-flight tasks and any change to a date, owner or scope.
4. **Calendar (OOO window):** list every meeting in the window. Mark which ones the user organizes and which they are invited to.
5. **Org directory:** confirm each proposed coverer is an internal colleague in the user's organization.
6. **Files:** find the current version of each supporting document in SharePoint or OneDrive and link it. Read trackers and matrices for owners and open items.
7. **Compile** the outputs below.

## Rules

- **Use the approval prompts, never skip them.** When the user asks for the auto-reply, request it as a real action so Cowork's approval card appears, and apply it only if the user clicks Approve. Calendar changes and messages are shown as one list first and applied only after the user approves. An explicit request never replaces the user's approval click.
- **Internal coverers only.** A coverer must be in the user's organization, checked against the directory. Never assign coverage to a customer, partner or vendor, even if they offer to help. Note any such offer in "What to do".
- **Newest source wins.** When two sources give different dates or owners, use the most recent one and cite it. Example: a Teams message that moves a deadline overrides the older email.
- **Cite every deadline.** For each deadline, record where it came from (person, channel and date).
- **Use owners already named.** When a document, tracker or matrix names an owner for an item, use that owner. Say "owner not identified" only after checking the files.
- **Check coverer availability.** Look in chats, email and calendars for coverers who are out during the window. If a coverer is out for part of it, flag a coverage gap and name a backup who has offered or who owns the area.
- **Catch small tasks.** Include one-off requests (send a file, upload a document, confirm a number, share notes) as Task rows, with an owner.
- **Current files only.** Link the latest version of each document. If an older version exists as an attachment, link the current one and mention that the old one is superseded.
- **Defer what can wait.** Items due after the return date, or that a manager said can wait, are marked "Defer" with no coverer.
- **How to choose a coverer (apply in order, and record the reason in "Why this coverer"):**
  1. The person already doing the work, or named for it in a thread, chat or document.
  2. The person who offered to cover it.
  3. The owner of that area, data or document.
  4. A colleague already attending the related meeting.
  5. The user's manager, as a last resort.
  Every coverer must be internal and available on the item's date. If they're out, use the next rule and flag the gap.
- **No years in outputs.** Write dates as weekday, month and day only (e.g. "Wed Dec 2"), never with the year, in every file, app, card, email and auto-reply. Name files without a year.
- **Plain text for anything a person reads in an approval.** Auto-replies and emails are plain text with line breaks (Teams handoff messages follow section 3). Never put HTML tags such as <p>, <br>, <ul> or <li> in them.

## Outputs

### 1. Handover tracker (Excel): branded, visual, easy to scan

File name: `OOO_Handoff_<start>_to_<return>.xlsx`, with dates as month and day only (e.g. `OOO_Handoff_Nov30_to_Dec11.xlsx`). Visible sheets, in this order: **Dashboard**, **Handoff**, **Calendar**, plus the hidden **ChartData** sheet. Open on Dashboard.

**Brand (optional):** if the user's team SharePoint site has a folder named **Brand** with a logo in it (e.g. `Brand/logo-wide.png`), treat it as **the user's own company logo** and insert it. If there is no Brand folder, or the image can't be inserted, show the company or team name in bold instead. Use the default colors below unless the user gives brand colors.

Default colors: primary dark green #1F5C3A, teal #2A8C87, gold #F0A33B, rust #9B5B2E, cream #FBF7EC, text #1F2A37, muted #6B7280, borders #E5E7EB.

**Sheet "Dashboard"** (no gridlines, Segoe UI throughout)
1. **Header band (rows 1–4, cream fill):** merge A1:C4 and insert the logo there, sized to fit. To the right, in merged cells:
   - Title, 26 pt bold, primary color: "Corporate Out-of-Office Handoff Plan"
   - "<user full name> · <job title, if available>", 13 pt
   - "Out <start> to <end> · Back <return date>", 13 pt, muted
   - Below the band, a thin primary-color bottom border across the sheet.
2. **KEY METRICS (row 6):** section label in uppercase muted text, then six KPI tiles side by side. Each tile has a primary-color header cell with a white bold uppercase label, a big number below it (28 pt bold), and a one-line caption. All numbers are formulas over the Handoff and Calendar sheets (COUNTA/COUNTIF/COUNTIFS), never typed in:
   - ITEMS HANDED OFF · AT RISK · BLOCKED · COVERAGE GAPS · CALENDAR ACTIONS · EST. HOURS SAVED
3. **Charts (native Excel charts, below the tiles, side by side):**
   - "Items by coverer": bar chart in the primary color
   - "Status mix": doughnut chart (On track teal, At risk gold, Blocked rust, Defer gray)
   - "Deadlines across the window": column chart with one column per working day from start to end
   Build the charts from helper tables on a separate sheet named **ChartData** that uses COUNTIF/COUNTIFS formulas over the Handoff and Calendar sheets. Hide that sheet, and put no helper data on the Dashboard. Set every chart color explicitly: bars primary #1F5C3A; doughnut slices On track #2A8C87, At risk #F0A33B, Blocked #9B5B2E, Defer #9CA3AF; deadline columns teal #2A8C87. Use Segoe UI for chart text and no chart borders.
4. **HOW COVERERS WERE CHOSEN (small note under the charts):** four short lines summarizing the coverage rules above.

**Sheet "Handoff"**
- Row 1: a small title, "Handoff items", 14 pt bold. Row 3 holds the table header.
- Exactly these 8 columns, one row per item, sorted by next deadline:

| Column | Rule |
|---|---|
| Item | Short name, 2 to 6 words |
| Status | On track / At risk / Blocked / Defer |
| Next deadline | e.g. "Wed Dec 2, noon" |
| Coverer | One internal name |
| Why this coverer | 3 to 8 words, e.g. "Owns the data; named in thread" |
| What to do | One line, at most 12 words; mention any backup ("Jordan backs up Dec 10–11") |
| Source | Short, e.g. "Alex, Teams, Nov 23" |
| Files | Link with a short display name |

- "Do before you leave" items come first, with the user as coverer.

**Sheet "Calendar":** Date · Meeting · Action (Decline / Hand off / Cancel) · Covered by · Why. One line each.

**Formatting (exact):** Segoe UI 11 pt; header rows in the primary color with white bold text; data rows white, with every other row cream #FBF7EC; thin #E5E7EB borders; no Excel table styles. Status cell only: At risk #FEF3C7, Blocked #FEE2E2, Defer #F3F4F6. Wrap text, row heights to fit, freeze panes below headers, filters on.

### 2. Interactive handoff app

Build this when the user asks for an app, dashboard or something to share. Use the App skill when it is available. Before building, tell the user that the app's data will be stored in a SharePoint list that people with access to that site can see, and ask which site to use. Then load every tracker item into the list, so everyone sees and updates the same data. Include "Done" as a status so coverers can mark items complete. (Creating the list still goes through Cowork's approval card.) If the App skill is not available, build the same design as a single self-contained interactive HTML file (inline CSS and JavaScript, no external libraries) named `OOO_Handoff_Dashboard.html`, and say which route you used.

#### Style: warm editorial (event-flyer look)
- **Font:** Segoe UI for everything (`font-family: "Segoe UI", "Segoe UI Variable", system-ui, sans-serif`). Display headline weight 800 with tight letter spacing; section titles 700; body 400.
- **Palette:** canvas #F6F3EE, white #FFFFFF, charcoal #2E333A (text and dark panels), muted text #6B6460, bronze accent #9A6B45, deep bronze panel #85593A, sand #DCCBB8, hairline borders #E3D6C8.
- **Eyebrow labels:** small uppercase labels in bronze, weight 700, letter spacing 0.18em, above every section (e.g. "THE HANDOFF AT A GLANCE", "WHO'S COVERING", "HANDOFF ECONOMICS").
- **Shapes:** large rounded panels (24 px radius) and fully rounded pill chips. Mix light and dark: content sits on the light canvas, and the two key panels are solid charcoal and solid deep bronze with white text.
- **Chips:** outlined pills (white fill, 1 px sand border, charcoal text). The selected chip is charcoal with white text. Primary actions are bronze pills with white text.
- **Status colors** are muted and warm, used only on small dots and pills: on track #3F7D5B, at risk #C98A2E, blocked #B54A3A, defer #9A9189.
- Generous whitespace, no gradients, no drop shadows, no logos, no stock icons. Show fewer things larger; details expand on click.

#### Layout (two columns on wide screens, one column on narrow)
1. **Hero (left, light canvas):** eyebrow "OUT OF OFFICE · <start> TO <return>", then a two-line display headline: "<length of absence> out." (e.g. "Two weeks out.") in charcoal and "Nothing stalls." in bronze. Below it, one muted line, "<user name> · back <return date>", and a row of outlined KPI pills: items, coverers, coverage gaps, calendar actions pending.
2. **At a glance (right, charcoal panel):** eyebrow "THE HANDOFF AT A GLANCE" and title "Every deadline, one view". A day-by-day strip across the OOO window with deadlines as status dots. Days a coverer is out are shaded bronze with a label (e.g. "Sam out"). Clicking a dot scrolls to its card.
3. **Who's covering (left):** eyebrow "WHO'S COVERING" and pill chips for All plus each coverer. Selecting a chip filters every view.
4. **Handover cards (left):** white rounded cards with a hairline border, showing project name (700), next deadline · coverer (muted) and a status pill. Click to expand action items, deadline source, backup and document links (which open in a new tab).
5. **Watch list (left):** eyebrow "WATCH LIST" with coverage gaps, at-risk or blocked items, and external offers not accepted.
6. **Calendar actions (left):** a compact list with Decline / Hand off / Cancel pills.
7. **Handoff economics (right, deep bronze panel):** eyebrow "HANDOFF ECONOMICS", a large number for estimated hours avoided, plus sources reviewed and items tracked, with the assumption in small text.

#### Behavior
Filters update instantly. Clicking a timeline dot scrolls to its card. All data comes from the tracker; invent nothing.

### 3. Coverer handoff messages in Teams (Adaptive Cards)

Each coverer receives their handoff **as a Teams message in a 1:1 chat with the user**. Don't render preview cards in the Cowork conversation, and don't write card JSON into files. In the final summary, list the coverers and their item counts under "Ready to send", and offer: "Say 'send the handoffs' and I'll message each coverer in Teams."

When the user asks to send (for example "send the handoffs" or "send Sam the handoff"):
1. For each coverer, send one Teams message in the 1:1 chat with the user, through Cowork's approval prompt.
2. Make the message an **Adaptive Card** (schema 1.5) if the Teams action supports card attachments. If it doesn't, send the same content as a well-formatted rich-text message (bold headings, short lines, links), and tell the user which format was used.
3. After sending, confirm with one short line per coverer, e.g. "Sent to Sam: 4 items".

**What every message contains (everything the coverer needs to act):**
- **Header:** "Handoff from <user full name>", then "<start> to <end> · back <return date>" (no year)
- **For each item:**
  - item name in bold, with status (On track / At risk / Blocked)
  - **Due:** the next deadline, with the time if known
  - **What to do:** the action items, as 1 to 3 short lines
  - **Why you:** the reason from the tracker
  - **Context:** the source (who said it, where, when) and any key number or decision they need
  - **Files:** each linked document with a short display name (as `Action.OpenUrl` buttons on a card)
- **Backup:** who backs them up, and on which dates
- **Footer:** "Full plan: <tracker link>" and "Please reply to confirm you've got these."

Keep the language plain and the lines short. One message per coverer; never combine coverers.

Show the coverage-plan email to the person who asked for the plan (or the user's manager) as plain text in the conversation only. Don't save it as a draft or send it until the user approves.

### 4. Out-of-office auto-reply (plain text, held for approval)

- **Internal:** dates, return date, and the coverer for each major area, as short plain-text lines.
- **External:** dates, return date and one general contact only. Never name customers, projects or internal topics, and never list internal email addresses. Example: "I'm out of the office from Mon Nov 30 through Fri Dec 11 and will reply when I return on Mon Dec 14. For anything urgent, please contact <backup contact>."
- Set the external audience to **contacts only**, not all senders.

### 5. Calendar actions (held for approval)

- Optional or large meetings: propose Decline with a short note.
- Meetings where a coverer attends: propose Decline and name the coverer.
- Meetings the user organizes: flag them, and propose either handing them to the coverer or cancelling that occurrence.
- Show all actions together as one list in the conversation and in the tracker's Calendar sheet. Apply them only after the user approves.

## Final summary in chat

End with a short summary, in this order:
1. **Do before you leave:** anything only the user can do before the start date. Factor in office closures and holidays mentioned in the sources.
2. **Coverage:** a table of coverers with their items and key dates.
3. **Gaps and risks:** coverage gaps, blocked or at-risk items, external offers not accepted, superseded documents.
4. **Pending approval:** calendar actions, auto-reply and messages, none applied yet.
5. **Handoff economics:** the number of sources reviewed (meetings, email threads, chats, files), items tracked, and calendar actions prepared. Add an estimate of manual time avoided using 5 minutes per source reviewed plus 10 minutes per tracker row and per calendar action, and show the assumption. Note that Cowork usage is billed in Copilot Credits, and that the actual consumption for this task can be checked in Copilot Credits usage reporting.
6. **Please check:** anything uncertain.

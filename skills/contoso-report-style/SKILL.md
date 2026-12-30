---
name: contoso-report-style
description: |
  Contoso Customer Service brand style for every Excel workbook, dashboard,
  document or slide produced from service ticket work. Use whenever you create
  or format a worklist, triage ranking, case brief, report, spreadsheet,
  dashboard or summary for Contoso, or when the user asks for something
  "branded", "polished", "in our style" or "ready to share with the team".
license: MIT
metadata:
  author: Contoso (sample company)
  version: "1.2"
---

# Contoso Customer Service report style

Apply this style to every file and dashboard you produce for Contoso service
work. The content rules of the skill doing the work still apply; this skill
only decides how the output looks.

## Brand basics

| Element | Value |
|---|---|
| Font | **Segoe UI** everywhere. Never Calibri, Arial or Times New Roman |
| Primary blue | `#0F6CBD` |
| Navy (titles) | `#11355E` |
| Light band | `#F3F8FD` |
| Border grey | `#D6DDE6` |
| Body text | `#242424` |
| Wordmark | The text **CONTOSO CUSTOMER SERVICE** in Segoe UI bold, primary blue, letter-spaced caps. This is the logo in every file and dashboard |
| Footer line | "Source: Contoso Service Desk (ServiceNow) · Prepared with Copilot Cowork" |

Status colours, used for pills, cells and badges:

| Status | Fill | Text |
|---|---|---|
| Overdue / Now | `#FDE7E9` | `#C50F1F` |
| Due within 24h / Today | `#FFF4CE` | `#8A5300` |
| Upcoming / On track | `#DFF6DD` | `#0E700E` |
| Neutral / Closed | `#F0F0F0` | `#616161` |

## Dates and times: always relative

Never show a calendar date (a month name or month/day number) in a headline,
card, pill, table, chart, document or reply. Readers see this work long after
it was made, and a calendar date makes it look old. Work out every date
against today and say it relatively:

| Instead of | Say |
|---|---|
| Today's date | today, this morning, 3 hours ago |
| Yesterday's date | yesterday |
| A date 2-6 days ago | last Friday, 4 days ago |
| A date 7+ days ago | a week ago, last Tuesday |
| Tomorrow's date | tomorrow |
| A date 2-6 days ahead | Thursday, in 3 days |
| A date 7+ days ahead | next Monday, in 6 days |
| A ship-by or deadline time | by tomorrow, 11 AM; within 2 days |

- Weekday names and clock times are fine ("Friday, 11 AM"). Month names and
  day numbers are not.
- In Excel, write the relative phrase as text in date columns ("2 days ago",
  "today, 11 AM"), and put an "As of: today" line in row 3.
- In file names, leave out the date: "Open Ticket Triage Worklist.xlsx",
  not "... - Dec 8.xlsx".
- Keep relative wording consistent: count days from today, not from another
  date in the story.

## Excel workbooks

Build every sheet the same way:

1. **Header band (rows 1-4).** Row 1: the wordmark, Segoe UI 11 bold, primary
   blue. Row 2: the sheet title, Segoe UI 18 bold, navy. Row 3: one line of
   context (scope and "As of: today"), Segoe UI 10, grey `#616161`. Row 4 empty,
   6 pt high. **Merge rows 1, 2 and 3 across the full width of the table and
   turn wrapping off in them**, so the wordmark, title and context line are
   never cut off by a narrow first column.
2. **Table header (row 5).** Segoe UI 10 bold, white text on primary blue,
   centred vertically, wrapped, 30 pt high.
3. **Body rows.** Segoe UI 10, body text colour, wrapped, aligned top.
   Alternate white and light band rows. Thin bottom border in border grey.
   Keep rows compact: one short sentence per cell, so no row is taller than
   about three lines.
4. **Status columns.** Fill each status cell with its status colour and
   matching text colour, bold. Never leave a status as plain text.
5. **Rank column.** Narrow (6), centred, bold. Ranks 1-3 in primary blue text.
6. **Column widths.** Size every column to its content so nothing shows as
   `#####`. Date columns hold the relative phrase as text (see above).
   Free-text columns (issue, evidence, next action) 40-60 wide.
7. **Freeze panes** below the table header and to the right of the ticket
   number column.
8. **Footer.** Two rows below the table, the footer line in Segoe UI 9 italic
   grey, merged across the table width.

Put the wordmark and header band on every sheet, not only the first.

Everything above is part of the style. Don't add images, sheet-tab colours,
filters or gridline settings, and don't mention them in your reply: the style
is complete without them.

## Dashboards and on-screen summaries

- Lead with the wordmark and a one-line
  headline that states the finding.
- KPI tiles use navy numbers; any number that signals a problem uses the
  Overdue text colour.
- Status pills use the status colours above.
- Keep the same palette and Segoe UI so the dashboard and the workbook look
  like one product.

## Documents and slides

Wordmark top left of the first page or title slide, navy Segoe UI headings,
primary blue for accents, the footer line on the last page or slide.

## What not to do

- Don't use any font other than Segoe UI.
- Don't use colours outside this palette.
- Don't put the brand style in place of content: missing data still shows
  as missing, never hidden by formatting.

# A company's story

Nine years of filings for one company, read as a story a business owner can follow in a minute.

**Live page:** https://filesure-tarangini.netlify.app/ (add `?dataset=empty`, `?dataset=messy` or `?dataset=long` to see the same page on other inputs)

![The page on a laptop](docs/desktop-top.jpg)

Built for the FileSure AI Builder internship take-home. The company and every figure are made up; the filings file came with the brief.

---

## What the page does

1. **Says what happened, in order.** One row per financial year: revenue, profit, margin, when the accounts were filed, and whatever else the company told the registrar that year — a director change, a share allotment, a loan.
2. **Shows how revenue and profit moved.** Two charts on one x-axis: revenue above the line, profit below it, so a loss is a bar hanging under zero instead of a dip in a line.
3. **Finds the problems in the data and says what it did about each one.** Eight findings, each with what the file says, why it matters, what the page did, and what changes for the reader.
4. **Works the same on a phone.** The chart is redrawn at a narrower width rather than scaled down, so the year labels stay readable; the timeline and the findings go to one column.

## The eight problems it found

| # | Problem | What the page does |
|---|---------|--------------------|
| 1 | Money is filed in rupees, lakhs and crores | Converts every figure to rupees once, shows ₹ lakh/crore |
| 2 | FY24 is labelled lakhs but is a crore figure | Reads it as crore, marks the bar, says why |
| 3 | FY22 has two sets of accounts, the second marked revised | Uses the later one, keeps the earlier figures visible |
| 4 | FY21 has no accounts at all | Shows a gap, estimates nothing |
| 5 | Filing S1081 appears twice | Matches the rows after normalising the dates, counts once |
| 6 | FY20 accounts filed 73 days late | Marks the year late with the number of days |
| 7 | A loan is repaid before it is registered | Shows both dates, flags it, refuses to call the loan closed |
| 8 | One date is written 29/10/2019, the rest ISO | Reads day-first only when the day cannot be a month |

Finding 2 is the one worth reading: the file says `unit: "lakhs", revenue: 8.91`. Taken at face value that year is a tenth of the years either side. Read as crores it is ₹8.91 crore, profit ₹77 lakh, and the margin (8.6%) matches the 7.2%–9.1% the other years earn. The label is the mistake, not the figure.

## How it works

```
filings.json
   │
   ├─ read.js      dates, units, duplicates, revised accounts, gaps, late filings
   │                 → one clean number per year, plus a note of every decision
   ├─ audit.js     reads those notes and writes the eight findings
   ├─ story.js     builds the headline, the summary and the four headline numbers
   └─ components/  chart, timeline, findings, method
```

`read.js` is the only place that touches the raw file. Everything downstream works on numbers that are already in rupees and already one-per-year, which is why the chart, the timeline and the table can never disagree with each other.

The page also runs on three other inputs, linked at the bottom of the page:

- **empty** — no filings at all: the page says so instead of drawing an empty chart.
- **messy** — an impossible date, an unknown unit, a missing profit, a blank row, a duplicate, and a unit that looks like a typo: every one is either used with a note or listed as dropped.
- **long** — thirty-five years: labels thin out, bars narrow, layout holds.

## Stack

React 18 and Vite, plain CSS, hand-drawn SVG charts, no chart library and no UI kit. About 1,100 lines including styles. No backend: the filings file is part of the build, so the page is static and loads in one request.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # dist/
```

## Decisions, and what I decided against

- **Two charts, not one.** Profit is about 9% of revenue, so bars for both on one scale make profit invisible, and two y-axes make the reader do arithmetic. Two charts sharing an x-axis keep both honest.
- **The findings are part of the page, not a footnote.** The brief asks what the data hides; a reader who is a CA wants the reasoning where the numbers are, not in a README.
- **No backend.** The input is one fixed file. A database or an API would add nothing a reader can see and a lot they cannot check.
- **No data library.** The charts are 60 lines of SVG. A chart library would have been faster and harder to explain on a call.
- **Nothing is silently fixed.** Every correction is a finding with a severity, and the years it touches are marked. A page that quietly "cleans" data is the thing a CA cannot trust.

## What is not here

- No authentication, no analytics, no cookies.
- No inference about ownership, control or creditworthiness beyond what the filings say.
- The annual returns in the file cover only three of the nine years; the page does not read that absence as non-filing.

## AI chats

`ai-chats/` holds the conversation and the build log for this project, in Markdown.

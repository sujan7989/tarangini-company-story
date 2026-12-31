# Build log — what the assistant did between the messages

This is not the chat. It is the log the assistant kept while building, written up
in plain words from its own session record so the work between messages is visible:
what it read, what it built, what it checked, and what went wrong.

Date: 31 December 2026, evening IST.

---

## 1. Reading the brief

- Opened Sujan's personal FileSure link. The page asked for a click to open his
  application, then showed the take-home brief. Read it in full and did not submit
  anything on that page.
- Downloaded the filings file the brief links to: one made-up company,
  Tarangini Packaging Private Limited, 19 filing rows.
- Noted how it is marked: AI steering 35, system architecture 20, functionality 20,
  presentation 15, design 10, and "we know every problem we put in the data".

## 2. Finding the problems in the data before building anything

Read all 19 rows by hand first, and wrote down every inconsistency:

1. money in three units: rupees (FY17), lakhs (most years), crores (FY23);
2. FY24 labelled lakhs but 8.91 against 638 lakh before and 1125 lakh after —
   read as crores the margin matches, so the label is the error;
3. FY22 filed twice, the second marked "Revised";
4. FY21 has no accounts at all;
5. filing S1081 appears twice, dated 29/10/2019 and 2019-10-29;
6. FY20 accounts filed 12 January 2021, 73 days after the 31 October deadline;
7. a loan repaid (30 June 2019) before it was registered (20 January 2020);
8. dates written in two formats.

The decision taken from that list: the page must show the problems, not hide them,
and every correction must be visible where it lands.

## 3. Building

- Stack chosen from what Sujan actually uses: React and JavaScript, no backend,
  no chart library, plain CSS. Small enough to explain live.
- One pipeline: read the file (dates, units, duplicates, revisions, gaps) →
  audit (the eight findings) → story (headline, summary, four numbers) →
  components (chart, timeline, findings, method).
- The chart is drawn as SVG by hand: revenue bars above the line, profit bars
  below it, so a loss hangs under zero.
- Built the empty, broken and 35-year test files so the page can be shown doing
  something sensible with each.

## 4. Checking

- Rendered the built page in a real browser at 1280px and at 390px and looked at
  it, rather than trusting the code.
- First pass found four things wrong, all fixed:
  - the chart shrank to an unreadable strip on a phone, so the chart now redraws
    at a narrower width instead of being scaled down;
  - 35 years of filings overlapped every year label, so labels now thin out;
  - sentences started in lower case ("two years ended in loss");
  - the duplicate finding showed both dates as 2019-10-29, which hid the point,
    so it now shows the dates as written in the file.
- Checked the empty file: says there is nothing to read instead of drawing an
  empty chart. Checked the broken file: 12 rows in, 9 used, 3 listed as dropped
  with reasons. Checked 35 years: labels thin, layout holds.

## 5. Putting it online

- Deployed the built page to Netlify, made the site public, and renamed it
  filesure-tarangini.
- Verified from a logged-out fetch, not from the signed-in browser: the page
  loads for anyone. Then opened it at phone width and looked at it again.

## 6. What went wrong (kept here because it is part of the work)

- Tried first to deploy Sujan's earlier 28 December repo instead, since it was his
  own work with his own Antigravity session. Cloning it was fine; installing its
  dependencies never finished in this environment (React 19, recharts, Tailwind 4,
  vitest), so it could not be built or deployed tonight.
- Tried Netlify's "import from Git" instead: connected GitHub, installed the
  Netlify app for that one repository, but Netlify never listed the repo.
- Tried Vercel: his account is protected by two-factor, which needs his phone.
- Tried GitHub Pages: GitHub's new-file field mangled the .github/workflows path,
  so that route was abandoned rather than risk more commits to his repo.

Conclusion recorded at 19:25: ship the page built tonight, and say so plainly
rather than present his older repo as something that runs.

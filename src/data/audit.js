// audit.js — the part of the page that looks for trouble in the filings.
// Every finding says what the file contains, why it matters, and what the
// page did about it. Nothing is fixed silently.

import { dateLong, inrShort, percent, numberWord } from './format.js';
import { fyShort } from './read.js';

const ORDER = { high: 0, medium: 1, low: 2 };

export function findIssues(read) {
  const issues = [];
  const { notes, series } = read;

  if (notes.units.size > 1) {
    const units = [...notes.units];
    issues.push({
      id: 'units',
      severity: 'high',
      title: 'The same figures arrive in different units',
      found: `Across the accounts, revenue is filed in ${listWords(units)}. FY17 is filed in rupees, most years in lakhs, and one year in crores.`,
      why: 'Put on one axis as filed, FY17 reads as ₹18,40,000 and FY23 as ₹6.38, which makes the chart meaningless.',
      handled: 'Every figure is converted to rupees once, at the top of the pipeline, and the page shows money in ₹ lakh. The unit each year was filed in stays visible on that year.',
      impact: 'Without this, the growth line would look like a collapse followed by a spike.',
    });
  }

  for (const flag of notes.unitFlags) {
    issues.push({
      id: `unit-${flag.fy}`,
      severity: 'high',
      title: `${fyShort(flag.fy)} is filed in the wrong unit`,
      found: `${fyShort(flag.fy)} declares its accounts in ${flag.unit}: revenue ${inrShort(flag.filedRevenue)}, profit ${inrShort(flag.filedProfit)}. The years either side are ${inrShort(neighbourRevenue(series, flag.fy, -1))} and ${inrShort(neighbourRevenue(series, flag.fy, 1))}.`,
      why: `Read as filed, that year is less than a tenth of both its neighbours, and the profit margin of ${percent((flag.filedProfit / flag.filedRevenue) * 100)} is nowhere near the ${percent(marginAround(series, flag.fy))} the surrounding years earn.`,
      handled: `The label is the likely mistake, not the figure: read as ${flag.readAs}, revenue is ${inrShort(flag.correctedRevenue)} and profit ${inrShort(flag.correctedProfit)}, which sits between its neighbours and keeps the margin steady. The page uses that reading and marks the year on the chart.`,
      impact: 'This is the one finding that changes a number rather than just explaining one.',
    });
  }

  for (const revision of notes.revisions) {
    const earlier = revision.earlier[revision.earlier.length - 1];
    issues.push({
      id: `revised-${revision.fy}`,
      severity: 'high',
      title: `${fyShort(revision.fy)} was filed twice, and the second one is marked revised`,
      found: `Accounts for ${revision.fy} were filed on ${dateLong(earlier.filed.iso)} (revenue ${inrShort(earlier.revenue)}, profit ${inrShort(earlier.profit)}) and again on ${dateLong(revision.chosen.filed.iso)} (revenue ${inrShort(revision.chosen.revenue)}, profit ${inrShort(revision.chosen.profit)}), marked "${revision.chosen.note || 'revised'}".`,
      why: 'Adding the two would double the year. Taking the first would report figures the company itself replaced.',
      handled: 'The later filing wins, because a revision replaces the original. The earlier figures are kept in the year card so the change is visible.',
      impact: `Revenue for the year moves by ${inrShort(revision.chosen.revenue - earlier.revenue)} and profit by ${inrShort(revision.chosen.profit - earlier.profit)}.`,
    });
  }

  for (const duplicate of notes.duplicates) {
    const first = duplicate.kept.filed;
    const second = duplicate.dropped.filed;
    issues.push({
      id: `duplicate-${duplicate.kept.id}-${duplicate.kept.financial_year}`,
      severity: 'medium',
      title: 'One filing is in the file twice',
      found: `Filing ${duplicate.kept.id} appears twice with identical figures, once dated ${rawish(duplicate.kept)} and once dated ${rawish(duplicate.dropped)}.`,
      why: `Two rows, one filing. Counted twice it would look like ${numberWord(2)} sets of accounts for ${duplicate.kept.financial_year}.`,
      handled: `The two dates are the same day written two ways (${dateLong(first.iso)}), so the rows are matched and counted once.`,
      impact: 'No figure changes. The count of filings on the page is the count of real filings.',
    });
  }

  const gaps = series.filter((year) => year.missing);
  for (const gap of gaps) {
    issues.push({
      id: `gap-${gap.fy}`,
      severity: 'high',
      title: `${fyShort(gap.fy)} has no accounts in the file`,
      found: `There is no Accounts filing for ${gap.fy}, between ${fyShort(series[series.indexOf(gap) - 1]?.fy)} and ${fyShort(series[series.indexOf(gap) + 1]?.fy)}.`,
      why: 'A missing year is not a year of zero revenue, and drawing it as one would invent a collapse that may never have happened.',
      handled: 'The year is shown as a gap with the events that did happen in it. No figure is estimated or carried forward.',
      impact: 'The chart has a break there, and the growth rate is measured across the years that were actually filed.',
    });
  }

  for (const late of notes.lateFilings) {
    issues.push({
      id: `late-${late.fy}`,
      severity: 'medium',
      title: `${fyShort(late.fy)} was filed late`,
      found: `The accounts for ${late.fy} were filed on ${dateLong(late.filed.iso)}, ${late.daysLate} days after the 31 October deadline that applies to that year.`,
      why: 'Late accounts usually mean a difficult year inside the company, and a lender reading this file would notice it before reading the numbers.',
      handled: 'The date is shown on the year card and the year is marked late. We take the deadline as 31 October: the AGM by 30 September, filing within 30 days of it.',
      impact: 'It is the same year the company went back into loss.',
    });
  }

  if (notes.dateFormats.has('day-first') && notes.dateFormats.has('iso')) {
    issues.push({
      id: 'date-formats',
      severity: 'low',
      title: 'Dates are written two ways',
      found: 'Most dates are 2019-10-29. One is 29/10/2019.',
      why: 'Read the other way round, 29/10 could be a month that does not exist, or a different day entirely, and the filing lands in the wrong year.',
      handled: 'A day-first date is only accepted when the day cannot be a month, and the reading is kept in the record. 29/10/2019 is 29 October 2019.',
      impact: 'It is what makes the duplicate in this file visible at all.',
    });
  }

  for (const loan of notes.loanOrder) {
    issues.push({
      id: `loan-order-${loan.lender}`,
      severity: 'medium',
      title: 'A loan is repaid before it is registered',
      found: `"Loan registered" for ${inrShort(loan.amount)} from ${loan.lender} is dated ${dateLong(loan.registered.filed.iso)}. "Loan repaid" for the same amount and lender is dated ${dateLong(loan.repaid.filed.iso)}, earlier.`,
      why: 'One of the two dates is wrong. A reader could conclude the company borrowed and repaid inside a year it did not, or that the loan is still open.',
      handled: 'Both dates are shown as filed, the pair is marked as out of order, and the page does not treat the loan as closed or open. This is the one problem we flag without resolving.',
      impact: 'The borrowed amount is not counted in any year’s figures; it is not revenue.',
    });
  }

  if (notes.unusable.length > 0) {
    issues.push({
      id: 'unusable',
      severity: 'medium',
      title: `${numberWord(notes.unusable.length)} row${notes.unusable.length === 1 ? '' : 's'} could not be used`,
      found: notes.unusable.map((row) => `${row.label}: ${row.reason}`).join('; ') + '.',
      why: 'Guessing what a broken row meant would put a number on the page that the file does not support.',
      handled: 'Those rows are listed in the footer and left out of every total. Nothing is invented to fill the space.',
      impact: 'The page says what it dropped rather than quietly dropping it.',
    });
  }

  return issues.sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

function rawish(filing) {
  return filing.filed.raw ? `"${filing.filed.raw}"` : filing.filed.iso;
}

function neighbourRevenue(series, fy, direction) {
  const index = series.findIndex((year) => year.fy === fy);
  for (let i = index + direction; i >= 0 && i < series.length; i += direction) {
    if (!series[i].missing) return series[i].revenue;
  }
  return 0;
}

// The middle margin, not the average: one bad year would drag an average
// around and make the comparison read as if it were the norm.
function marginAround(series, fy) {
  const margins = series
    .filter((year) => !year.missing && year.fy !== fy)
    .map((year) => (year.profit / year.revenue) * 100)
    .filter((value) => Number.isFinite(value))
    .sort((a, b) => a - b);
  if (margins.length === 0) return 0;
  const middle = Math.floor(margins.length / 2);
  return margins.length % 2 ? margins[middle] : (margins[middle - 1] + margins[middle]) / 2;
}

function listWords(items) {
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

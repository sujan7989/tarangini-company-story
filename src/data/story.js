// story.js — turns the clean numbers into the sentences a reader meets first.
// Every sentence is built from the data, so a different file tells a different
// story with the same words.

import { dateLong, inrShort, percent, times, numberWord } from './format.js';
import { fyShort } from './read.js';

export function buildStory(read, issues) {
  const filled = read.series.filter((year) => !year.missing);
  if (filled.length === 0) {
    return { empty: true, company: read.company };
  }

  const first = filled[0];
  const last = filled[filled.length - 1];
  const span = last.endYear - first.endYear + 1;
  const multiple = last.revenue / first.revenue;
  const cagr = span > 1 ? Math.pow(last.revenue / first.revenue, 1 / (span - 1)) - 1 : 0;
  const losses = filled.filter((year) => year.profit < 0);
  const best = filled.reduce((a, b) => (b.profit > a.profit ? b : a));
  const previous = filled[filled.length - 2];
  const margin = (last.profit / last.revenue) * 100;
  const growth = previous ? (last.revenue / previous.revenue - 1) * 100 : null;
  const changedFigures = issues.filter((issue) => issue.severity === 'high').length;

  const incorporation = read.incorporation;
  const directors = Array.isArray(incorporation?.directors) ? incorporation.directors : [];
  const capital = Number(incorporation?.capital_inr);

  const standfirst = [];

  if (incorporation) {
    const money = Number.isFinite(capital) ? ` with ${inrShort(capital)} of capital` : '';
    const people = directors.length
      ? `, and ${listWords(directors)} as directors`
      : '';
    standfirst.push(`Incorporated on ${dateLong(incorporation.filed.iso)}${money}${people}.`);
  }

  standfirst.push(
    `Revenue went from ${inrShort(first.revenue)} in ${fyShort(first.fy)} to ${inrShort(last.revenue)} in ${fyShort(last.fy)}, ${times(multiple)} in ${numberWord(span)} years — about ${percent(cagr * 100, 0)} a year.`,
  );

  if (losses.length === 0) {
    standfirst.push(`Every year on file ended in profit, the best of them ${fyShort(best.fy)} at ${inrShort(best.profit)}.`);
  } else {
    standfirst.push(
      `${sentenceStart(losses.length === 1 ? 'one year' : `${numberWord(losses.length)} years`)} ended in loss (${losses.map((year) => fyShort(year.fy)).join(', ')}); the best year so far is ${fyShort(best.fy)} at ${inrShort(best.profit)}.`,
    );
  }

  if (issues.length === 0) {
    standfirst.push('Nothing in the filings contradicts itself, so no figure needed correcting.');
  } else {
    standfirst.push(
      `We found ${numberWord(issues.length)} problems in the filings. ${sentenceStart(numberWord(changedFigures))} of them changed a figure; the rest are marked where they happen.`,
    );
  }

  const stats = [
    {
      label: `Revenue, ${fyShort(last.fy)}`,
      value: inrShort(last.revenue),
      note: growth === null ? 'first year on file' : `${growth >= 0 ? 'up' : 'down'} ${percent(Math.abs(growth), 1)} on ${fyShort(previous.fy)}`,
    },
    {
      label: `Profit, ${fyShort(last.fy)}`,
      value: inrShort(last.profit),
      note: `${percent(margin, 1)} of revenue`,
    },
    {
      label: 'Growth a year',
      value: percent(cagr * 100, 0),
      note: `${fyShort(first.fy)} to ${fyShort(last.fy)}, compound`,
    },
    {
      label: losses.length ? 'Loss years' : 'Profitable years',
      value: losses.length ? String(losses.length) : `${filled.length} of ${filled.length}`,
      note: losses.length ? losses.map((year) => fyShort(year.fy)).join(', ') : 'no loss on file',
    },
  ];

  return {
    empty: false,
    company: read.company,
    title: `From ${inrShort(first.revenue)} to ${inrShort(last.revenue)} in ${numberWord(span)} years`,
    standfirst,
    stats,
    first,
    last,
    span,
    multiple,
    cagr,
    losses,
    filingsCount: read.filings.length,
    yearsCount: filled.length,
  };
}

function sentenceStart(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function listWords(items) {
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// read.js — one job: turn the filings file into numbers the page can trust,
// and keep a note of every decision it had to make on the way.

export const UNIT_IN_RUPEES = { rupees: 1, lakhs: 1e5, crores: 1e7 };

// One step up the unit ladder. Used only by the "this label looks wrong" check.
const UNIT_STEP = { rupees: 1e5, lakhs: 1e2 };

const DAY = 86400000;

export function parseDate(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();

  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (m) return makeDate(+m[1], +m[2], +m[3], 'iso', text);

  // 29/10/2019 — day first, as Indian filings usually write it.
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  if (m) return makeDate(+m[3], +m[2], +m[1], 'day-first', text);

  return null;
}

function makeDate(year, month, day, format, raw) {
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCDate() !== day || check.getUTCMonth() !== month - 1) return null;
  return {
    iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    ms,
    format,
    raw,
  };
}

export function fyEndYear(fy) {
  const m = /^(\d{4})-(\d{2})$/.exec(typeof fy === 'string' ? fy.trim() : '');
  return m ? Number(m[1]) + 1 : null;
}

export function fyShort(fy) {
  const m = /^(\d{4})-(\d{2})$/.exec(fy || '');
  return m ? `FY${m[2]}` : String(fy || '');
}

export function numberOrNull(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const cleaned = value.replace(/[,\s₹]/g, '');
    if (cleaned !== '' && Number.isFinite(Number(cleaned))) return Number(cleaned);
  }
  return null;
}

// The statutory deadline we hold the filings to: the AGM by 30 September,
// the accounts filed within 30 days of it, so 31 October after the year ends.
function deadlineFor(endYear) {
  return Date.UTC(endYear, 9, 31);
}

export function readFilings(source) {
  const notes = {
    duplicates: [],
    revisions: [],
    unusable: [],
    dateFormats: new Set(),
    units: new Set(),
    lateFilings: [],
    unitFlags: [],
    loanOrder: [],
  };

  const company = typeof source?.company === 'string' ? source.company : 'This company';
  const disclaimer = typeof source?.note === 'string' ? source.note : '';

  if (!Array.isArray(source?.filings)) {
    return {
      company,
      disclaimer,
      filings: [],
      series: [],
      events: [],
      incorporation: null,
      notes,
      emptyReason: 'The file has no filings list in it.',
    };
  }

  const filings = [];
  source.filings.forEach((row, index) => {
    const label = row && (row.id || `row ${index + 1}`);
    if (!row || typeof row !== 'object') {
      notes.unusable.push({ label: `Row ${index + 1}`, reason: 'not a filing at all' });
      return;
    }
    const form = typeof row.form === 'string' ? row.form.trim() : '';
    if (!form) {
      notes.unusable.push({ label, reason: 'no form name, so we cannot say what was filed' });
      return;
    }
    const filed = parseDate(row.filed);
    if (!filed) {
      notes.unusable.push({
        label,
        reason: `filed date "${String(row.filed)}" is not a date we can read`,
      });
      return;
    }
    notes.dateFormats.add(filed.format);
    filings.push({ ...row, id: row.id ? String(row.id) : null, form, filed });
  });

  // Same filing twice? Compare after dates are normalised, because the same
  // filing can arrive written two ways (29/10/2019 and 2019-10-29).
  const seen = new Map();
  const unique = [];
  for (const filing of filings) {
    const key = [
      filing.id,
      filing.form,
      filing.financial_year,
      filing.filed.iso,
      filing.revenue,
      filing.profit,
      filing.shares,
      filing.amount_inr,
      filing.note,
    ].join('|');
    if (seen.has(key)) {
      notes.duplicates.push({ kept: seen.get(key), dropped: filing });
      continue;
    }
    seen.set(key, filing);
    unique.push(filing);
  }

  // Accounts: one row per financial year, the last one filed wins.
  const byFy = new Map();
  for (const filing of unique) {
    if (filing.form !== 'Accounts') continue;
    const fy = typeof filing.financial_year === 'string' ? filing.financial_year.trim() : '';
    const endYear = fyEndYear(fy);
    if (!endYear) {
      notes.unusable.push({
        label: filing.id || 'Accounts filing',
        reason: 'accounts with no financial year, so we cannot place it',
      });
      continue;
    }
    const unit = typeof filing.unit === 'string' ? filing.unit.trim().toLowerCase() : '';
    const factor = UNIT_IN_RUPEES[unit];
    if (!factor) {
      notes.unusable.push({
        label: filing.id || 'Accounts filing',
        reason: `unit "${String(filing.unit)}" is not one we can convert`,
      });
      continue;
    }
    const revenue = numberOrNull(filing.revenue);
    const profit = numberOrNull(filing.profit);
    if (revenue === null || profit === null) {
      notes.unusable.push({
        label: filing.id || 'Accounts filing',
        reason: 'revenue or profit is missing or not a number',
      });
      continue;
    }
    notes.units.add(unit);
    const record = {
      fy,
      endYear,
      unit,
      revenue: revenue * factor,
      profit: profit * factor,
      revenueAsFiled: revenue,
      profitAsFiled: profit,
      filed: filing.filed,
      filingId: filing.id,
      note: typeof filing.note === 'string' ? filing.note : '',
      daysLate: Math.round((filing.filed.ms - deadlineFor(endYear)) / DAY),
    };
    if (!byFy.has(fy)) byFy.set(fy, []);
    byFy.get(fy).push(record);
  }

  const accounts = [];
  for (const [fy, list] of byFy) {
    list.sort((a, b) => a.filed.ms - b.filed.ms);
    const chosen = list[list.length - 1];
    accounts.push(chosen);
    if (list.length > 1) {
      notes.revisions.push({ fy, chosen, earlier: list.slice(0, -1) });
    }
  }
  accounts.sort((a, b) => a.endYear - b.endYear);

  // A unit label can be wrong even when it is a unit we know. If a year is
  // less than a tenth of both its neighbours, and reading it one step up
  // lands it back between them, the label is the likely mistake.
  for (let i = 1; i < accounts.length - 1; i += 1) {
    const previous = accounts[i - 1];
    const current = accounts[i];
    const next = accounts[i + 1];
    const low = Math.min(previous.revenue, next.revenue);
    const high = Math.max(previous.revenue, next.revenue);
    if (current.revenue * 10 >= low) continue;
    const step = UNIT_STEP[current.unit];
    if (!step) continue;
    const stepped = current.revenue * step;
    if (stepped < low / 2 || stepped > high * 2) continue;
    current.revenueCorrected = stepped;
    current.profitCorrected = current.profit * step;
    notes.unitFlags.push({
      fy: current.fy,
      unit: current.unit,
      readAs: current.unit === 'lakhs' ? 'crores' : 'lakhs',
      filedRevenue: current.revenue,
      correctedRevenue: stepped,
      filedProfit: current.profit,
      correctedProfit: current.profit * step,
      filingId: current.filingId,
    });
  }

  for (const account of accounts) {
    if (account.daysLate > 45) {
      notes.lateFilings.push({
        fy: account.fy,
        filed: account.filed,
        daysLate: account.daysLate,
        filingId: account.filingId,
      });
    }
  }

  const events = unique.filter((filing) => filing.form !== 'Accounts');
  const incorporation =
    events.find((filing) => /incorporat/i.test(filing.form)) || null;

  const series = buildSeries(accounts, events);

  // A loan that is repaid before it is registered means at least one of the
  // two dates is wrong. We keep both and say so rather than netting them off.
  const loans = new Map();
  for (const filing of events) {
    const lender = typeof filing.lender === 'string' ? filing.lender : '';
    if (!lender) continue;
    const key = `${lender}|${filing.amount_inr ?? ''}`;
    if (!loans.has(key)) loans.set(key, { lender, amount: filing.amount_inr });
    const entry = loans.get(key);
    if (/register/i.test(filing.form)) entry.registered = filing;
    if (/repay|repaid/i.test(filing.form)) entry.repaid = filing;
  }
  for (const entry of loans.values()) {
    if (entry.registered && entry.repaid && entry.repaid.filed.ms < entry.registered.filed.ms) {
      notes.loanOrder.push(entry);
    }
  }

  return {
    company,
    disclaimer,
    filings: unique,
    accounts,
    series,
    events,
    incorporation,
    notes,
    emptyReason: series.length === 0 ? 'The file has no accounts we can read.' : null,
  };
}

function buildSeries(accounts, events) {
  if (accounts.length === 0) return [];
  const first = accounts[0].endYear;
  const last = accounts[accounts.length - 1].endYear;
  const byYear = new Map(accounts.map((account) => [account.endYear, account]));
  const series = [];

  for (let endYear = first; endYear <= last; endYear += 1) {
    const account = byYear.get(endYear);
    const fy = `${endYear - 1}-${String(endYear).slice(2)}`;
    if (!account) {
      series.push({ fy, endYear, missing: true, events: [] });
      continue;
    }
    series.push({
      fy: account.fy,
      endYear,
      missing: false,
      revenue: account.revenueCorrected ?? account.revenue,
      profit: account.profitCorrected ?? account.profit,
      filedRevenue: account.revenue,
      filedProfit: account.profit,
      unit: account.unit,
      corrected: account.revenueCorrected != null,
      filed: account.filed,
      daysLate: account.daysLate,
      filingId: account.filingId,
      events: [],
    });
  }

  // Every non-accounts filing belongs to the financial year it fell in
  // (1 April to 31 March), so a director change shows up in the right year.
  for (const filing of events) {
    const date = new Date(filing.filed.ms);
    const month = date.getUTCMonth() + 1;
    const year = date.getUTCFullYear();
    const endYear = month >= 4 ? year + 1 : year;
    const entry = series.find((item) => item.endYear === endYear);
    if (entry) entry.events.push(filing);
    else series[0]?.events.push(filing);
  }

  return series;
}

// Thirty-five years, generated so the layout can be tested at four times the length.
const filings = [
  {
    id: 'L0',
    form: 'Incorporation',
    filed: '1989-06-14',
    financial_year: null,
    directors: ['R. Iyer', 'S. Bhat'],
    capital_inr: 200000,
  },
];

let revenue = 4.2; // lakhs
for (let i = 0; i < 35; i += 1) {
  const startYear = 1990 + i;
  revenue *= 1.11;
  const loss = i % 9 === 4 || i === 12;
  const profit = revenue * (loss ? -0.04 : 0.065);
  filings.push({
    id: `L${i + 1}`,
    form: 'Accounts',
    filed: `${startYear + 1}-10-${String(20 + (i % 9)).padStart(2, '0')}`,
    financial_year: `${startYear}-${String(startYear + 1).slice(2)}`,
    unit: 'lakhs',
    revenue: Math.round(revenue * 10) / 10,
    profit: Math.round(profit * 10) / 10,
  });
}

export default {
  note: 'Thirty-five years of generated accounts, to test the layout at length.',
  company: 'Shakti Engineering Works Limited',
  filings,
};

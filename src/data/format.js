// format.js — every number and date the page shows passes through here,
// so the same figure is written the same way everywhere.

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function dateLong(iso) {
  if (!iso) return '';
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// Indian digit grouping: 1,12,46,000 rather than 11,246,000.
export function groupIndian(value) {
  const rounded = Math.round(Math.abs(value));
  const text = String(rounded);
  if (text.length <= 3) return text;
  const last3 = text.slice(-3);
  const rest = text.slice(0, -3);
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}`;
}

// Short money, in the unit an owner would say out loud.
export function inrShort(value) {
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  if (abs >= 1e7) return `${sign}₹${trim(abs / 1e7)} crore`;
  if (abs >= 1e5) return `${sign}₹${trim(abs / 1e5)} lakh`;
  if (abs >= 1000) return `${sign}₹${groupIndian(abs)}`;
  return `${sign}₹${Math.round(abs)}`;
}

function trim(value) {
  const fixed = value >= 100 ? value.toFixed(0) : value.toFixed(2);
  return fixed.replace(/\.?0+$/, '');
}

export function inrFull(value) {
  const sign = value < 0 ? '−' : '';
  return `${sign}₹${groupIndian(value)}`;
}

export function lakh(value) {
  return value / 1e5;
}

export function percent(value, digits = 1) {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(digits)}%`;
}

export function times(value) {
  if (!Number.isFinite(value)) return '—';
  if (value >= 100) return `${Math.round(value)}×`;
  return `${value.toFixed(1).replace(/\.0$/, '')}×`;
}

export function numberWord(value) {
  const words = [
    'no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
    'nine', 'ten', 'eleven', 'twelve',
  ];
  return words[value] ?? String(value);
}

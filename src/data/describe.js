// describe.js — one sentence for any filing, in plain English.

import { dateLong, inrShort } from './format.js';

export function describeFiling(filing) {
  const form = filing.form;
  const lower = form.toLowerCase();
  const when = dateLong(filing.filed.iso);

  if (lower.includes('incorporat')) {
    const directors = Array.isArray(filing.directors) ? filing.directors : [];
    const capital = Number(filing.capital_inr);
    const parts = [];
    if (Number.isFinite(capital)) parts.push(`with ${inrShort(capital)} of capital`);
    if (directors.length) parts.push(`directors: ${directors.join(' and ')}`);
    return { when, text: `Company incorporated${parts.length ? ` ${parts.join('; ')}` : ''}.` };
  }

  if (lower.includes('annual return')) {
    const holders = Number(filing.shareholders);
    return {
      when,
      text: `Annual return filed${Number.isFinite(holders) ? `, ${holders} shareholders on record` : ''}.`,
    };
  }

  if (lower.includes('allotment')) {
    const shares = Number(filing.shares);
    const raised = Number(filing.raised_inr);
    const bits = [];
    if (Number.isFinite(shares)) bits.push(`${shares.toLocaleString('en-IN')} new shares`);
    if (Number.isFinite(raised)) bits.push(`${inrShort(raised)} raised`);
    return { when, text: `Share allotment: ${bits.join(', ') || 'new shares issued'}.` };
  }

  if (lower.includes('loan') && lower.includes('register')) {
    const amount = Number(filing.amount_inr);
    return {
      when,
      text: `Loan registered${Number.isFinite(amount) ? ` of ${inrShort(amount)}` : ''}${filing.lender ? ` with ${filing.lender}` : ''}.`,
    };
  }

  if (lower.includes('loan') && (lower.includes('repay') || lower.includes('repaid'))) {
    const amount = Number(filing.amount_inr);
    return {
      when,
      text: `Loan${Number.isFinite(amount) ? ` of ${inrShort(amount)}` : ''}${filing.lender ? ` to ${filing.lender}` : ''} marked repaid.`,
    };
  }

  if (lower.includes('director') && lower.includes('left')) {
    return { when, text: `${filing.name || 'A director'} left the board.` };
  }

  if (lower.includes('director') && (lower.includes('join') || lower.includes('appoint'))) {
    return { when, text: `${filing.name || 'A director'} joined the board.` };
  }

  return { when, text: `${form} filed.` };
}

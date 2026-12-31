import React from 'react';

const RULES = [
  {
    title: 'Everything is converted to rupees once',
    body: 'The file writes money in rupees, lakhs and crores. Each figure is multiplied to rupees as it is read, and the page shows money in ₹ lakh or ₹ crore. The unit the year was filed in stays on that year.',
  },
  {
    title: 'One year, one set of accounts',
    body: 'When a year has more than one Accounts filing, the last one filed wins, because a later filing replaces an earlier one. The earlier figures stay visible on the year.',
  },
  {
    title: 'A missing year stays missing',
    body: 'No year is estimated, carried forward or filled in. The chart breaks and the year says so.',
  },
  {
    title: 'Late means after 31 October',
    body: 'Accounts are due within 30 days of the AGM, which is due within six months of the year ending, so we hold a year to 31 October after it ends. Anything later is marked late, with the number of days.',
  },
  {
    title: 'Broken rows are listed, not guessed',
    body: 'A row with no date, no form, no year or an unknown unit cannot be placed, so it is left out of every total and listed below.',
  },
  {
    title: 'Nothing is claimed that the file does not say',
    body: 'We do not adjust for inflation, we do not read ownership from an annual return, and we do not treat a missing filing as a missing event.',
  },
];

export default function Method({ read, dataset }) {
  return (
    <section className="section section--method" id="method">
      <div className="section__head">
        <h2>How we read the numbers</h2>
        <p>
          Six rules decide every figure on this page. They are written down so a
          reader can disagree with one and know exactly what it changed.
        </p>
      </div>

      <ol className="rules">
        {RULES.map((rule) => (
          <li key={rule.title}>
            <h3>{rule.title}</h3>
            <p>{rule.body}</p>
          </li>
        ))}
      </ol>

      {read.notes.unusable.length > 0 && (
        <div className="dropped">
          <h3>Rows this page could not use</h3>
          <ul>
            {read.notes.unusable.map((row) => (
              <li key={`${row.label}-${row.reason}`}>
                <strong>{row.label}</strong> — {row.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="robust">
        <h3>The same page on a broken file</h3>
        <p>
          A file like this is rarely clean. These links run the same pipeline on
          three other inputs, so you can see what happens when the data is empty,
          wrong, or much longer.
        </p>
        <ul className="robust__links">
          <li>
            <a href="?dataset=empty" className={dataset === 'empty' ? 'is-active' : undefined}>
              An empty file
            </a>
            <span>No filings at all.</span>
          </li>
          <li>
            <a href="?dataset=messy" className={dataset === 'messy' ? 'is-active' : undefined}>
              A broken file
            </a>
            <span>Bad dates, unknown units, a missing profit, a blank row.</span>
          </li>
          <li>
            <a href="?dataset=long" className={dataset === 'long' ? 'is-active' : undefined}>
              Thirty-five years
            </a>
            <span>Four times the years, to see whether the layout holds.</span>
          </li>
          <li>
            <a href="./" className={dataset === 'filed' ? 'is-active' : undefined}>
              The real file
            </a>
            <span>Tarangini Packaging, as FileSure sent it.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

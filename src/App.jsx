import React, { useMemo } from 'react';
import filed from './data/filings.json';
import empty from './data/fixtures/empty.js';
import messy from './data/fixtures/messy.js';
import long from './data/fixtures/long.js';
import { readFilings } from './data/read.js';
import { findIssues } from './data/audit.js';
import { buildStory } from './data/story.js';
import { fyShort } from './data/read.js';
import MoneyChart from './components/MoneyChart.jsx';
import Timeline from './components/Timeline.jsx';
import Issues from './components/Issues.jsx';
import Method from './components/Method.jsx';

const DATASETS = { filed, empty, messy, long };

export default function App() {
  const dataset = useMemo(() => {
    const name = new URLSearchParams(window.location.search).get('dataset');
    return DATASETS[name] ? name : 'filed';
  }, []);

  const source = DATASETS[dataset];
  const read = useMemo(() => readFilings(source), [source]);
  const issues = useMemo(() => findIssues(read), [read]);
  const story = useMemo(() => buildStory(read, issues), [read, issues]);

  return (
    <div className="shell">
      <header className="masthead">
        <a className="masthead__mark" href="./">
          A company&rsquo;s story
        </a>
        <p className="masthead__note">
          {dataset !== 'filed' && (
            <a className="masthead__back" href="./">
              Back to Tarangini&rsquo;s page
            </a>
          )}
          {read.filings.length === 0
            ? 'No filings on file'
            : `${read.filings.length} filings on file`}{' '}
          &middot; MCA records, made up
        </p>
      </header>

      <main>
        {story.empty ? (
          <EmptyState read={read} />
        ) : (
          <>
            <section className="hero">
              <p className="eyebrow">{read.company}</p>
              <h1>{story.title}</h1>
              <div className="hero__body">
                {story.standfirst.map((sentence) => (
                  <p key={sentence}>{sentence}</p>
                ))}
              </div>
              <dl className="stats">
                {story.stats.map((stat) => (
                  <div className="stat" key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                    <p>{stat.note}</p>
                  </div>
                ))}
              </dl>
            </section>

            <section className="section" id="numbers">
              <div className="section__head">
                <h2>Revenue and profit, year by year</h2>
                <p>
                  Revenue is the bars above the line. Profit is the bars below it, so a
                  loss shows as a bar hanging under zero. Tap a year to read what
                  happened in it.
                </p>
              </div>
              <MoneyChart series={read.series} />
              <NumbersTable series={read.series} />
            </section>

            <section className="section" id="years">
              <div className="section__head">
                <h2>What happened, in order</h2>
                <p>
                  Every year the company filed accounts, and what else it told the
                  registrar that year. Years with no accounts are left empty rather
                  than filled in.
                </p>
              </div>
              <Timeline series={read.series} />
            </section>

            <section className="section" id="problems">
              <div className="section__head">
                <h2>Problems in the data, and what we did about them</h2>
                <p>
                  This is the part that matters. The file has {issues.length} things
                  wrong with it. Each one says what the filing contains, why it is a
                  problem, and what the page does with it.
                </p>
              </div>
              <Issues issues={issues} />
            </section>
          </>
        )}

        {!story.empty && <Method read={read} dataset={dataset} />}
      </main>

      <footer className="footer">
        <div>
          <p className="footer__label">Source</p>
          <p>
            {read.disclaimer || 'Filings supplied with the FileSure take-home project.'}{' '}
            Every figure on this page comes from that file; nothing is estimated.
          </p>
        </div>
        <div>
          <p className="footer__label">Built by</p>
          <p>Akkisetty Sujan Kumar Reddy &middot; December 2026</p>
        </div>
      </footer>
    </div>
  );
}

function EmptyState({ read }) {
  return (
    <section className="hero hero--empty">
      <p className="eyebrow">{read.company}</p>
      <h1>There is nothing to tell yet</h1>
      <p className="hero__lede">
        {read.emptyReason} A company with no readable accounts has no story to tell,
        so the page says so instead of drawing an empty chart.
      </p>
      <div className="empty-note">
        <p className="footer__label">What this page needs</p>
        <p>
          A list of filings, each with a form name and a date, and for every year an
          Accounts filing with revenue, profit and the unit they are written in.
        </p>
        <p className="empty-note__back">
          <a href="./">See the page with a real file: Tarangini Packaging</a>
        </p>
      </div>
    </section>
  );
}

function NumbersTable({ series }) {
  return (
    <details className="table-block">
      <summary>The numbers, year by year</summary>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Revenue</th>
              <th scope="col">Profit</th>
              <th scope="col">Margin</th>
              <th scope="col">Filed</th>
            </tr>
          </thead>
          <tbody>
            {series.map((year) =>
              year.missing ? (
                <tr key={year.fy} className="is-missing">
                  <th scope="row">{fyShort(year.fy)}</th>
                  <td colSpan={4}>No accounts filed</td>
                </tr>
              ) : (
                <tr key={year.fy}>
                  <th scope="row">{fyShort(year.fy)}</th>
                  <td>
                    {inr(year.revenue)}
                    {year.corrected && <span className="flag">unit corrected</span>}
                  </td>
                  <td className={year.profit < 0 ? 'is-negative' : undefined}>
                    {inr(year.profit)}
                  </td>
                  <td>{((year.profit / year.revenue) * 100).toFixed(1)}%</td>
                  <td>{year.filed.iso}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function inr(value) {
  const sign = value < 0 ? '−' : '';
  return `${sign}₹${(Math.abs(value) / 1e5).toFixed(1)} L`;
}

import React, { useMemo, useState } from 'react';
import filed from './data/filings.json';
import empty from './data/fixtures/empty.js';
import messy from './data/fixtures/messy.js';
import long from './data/fixtures/long.js';
import { readFilings, fyShort } from './data/read.js';
import { findIssues } from './data/audit.js';
import { buildStory } from './data/story.js';
import MoneyChart from './components/MoneyChart.jsx';
import Timeline from './components/Timeline.jsx';
import Issues from './components/Issues.jsx';
import Method from './components/Method.jsx';
import Decisions from './components/Decisions.jsx';

const DATASETS = { filed, empty, messy, long };

export default function App() {
  const [dataset, setDataset] = useState(() => {
    const name = new URLSearchParams(window.location.search).get('dataset');
    return DATASETS[name] ? name : 'filed';
  });

  function chooseDataset(name) {
    setDataset(name);
    const url = new URL(window.location.href);
    if (name === 'filed') url.searchParams.delete('dataset');
    else url.searchParams.set('dataset', name);
    window.history.replaceState({}, '', url);
  }

  const source = DATASETS[dataset];
  const read = useMemo(() => readFilings(source), [source]);
  const issues = useMemo(() => findIssues(read), [read]);
  const story = useMemo(() => buildStory(read, issues), [read, issues]);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar__row">
          <a className="topbar__mark" href="./">
            A company&rsquo;s story
          </a>
          <p className="topbar__note">
            {read.filings.length === 0
              ? 'No filings on file'
              : `${read.filings.length} filings on file`}
            <span className="topbar__dot">·</span> MCA records, made up
          </p>
        </div>
        <nav className="topbar__nav" aria-label="Sections">
          <a href="#story">The story</a>
          <a href="#years">Year by year</a>
          <a href="#numbers">Revenue and profit</a>
          <a href="#problems">The problems</a>
          <a href="#decisions">Decisions</a>
          <a href="#ai">How I built it</a>
          <a href="/dashboard">Dashboard</a>
        </nav>
        <label className="dataset">
          <span className="dataset__label">Data</span>
          <select
            className="dataset__select"
            value={dataset}
            onChange={(event) => chooseDataset(event.target.value)}
            aria-label="Load a different filings file"
          >
            <option value="filed">Tarangini, as filed</option>
            <option value="empty">An empty file</option>
            <option value="messy">A broken file</option>
            <option value="long">Thirty-five years</option>
          </select>
        </label>
      </header>

      <main>
        {story.empty ? (
          <EmptyState read={read} />
        ) : (
          <>
            <section className="hero" id="story">
              <p className="eyebrow">{read.company}</p>
              <h1>{story.title}</h1>
              <p className="hero__lede">{story.standfirst[0]}</p>
              <dl className="stats">
                {story.stats.map((stat) => (
                  <div className="stat" key={stat.label}>
                    <dd>{stat.value}</dd>
                    <dt>{stat.label}</dt>
                  </div>
                ))}
              </dl>
              <p className="hero__hint">Nine years of filings, one page. Tap a year to read it.</p>
            </section>

            <section className="section" id="years">
              <div className="section__head">
                <h2>Year by year</h2>
                <p>The accounts, and what else the company told the registrar that year.</p>
              </div>
              <Timeline series={read.series} />
            </section>

            <section className="section" id="numbers">
              <div className="section__head">
                <h2>Revenue and profit</h2>
                <p>Revenue above the line, profit below it, so a loss hangs under zero.</p>
              </div>
              <MoneyChart series={read.series} />
              <NumbersTable series={read.series} />
            </section>

            <section className="section" id="problems">
              <div className="section__head">
                <h2>Eight problems in the file</h2>
                <p>
                  Each one: what the file says, what the page does with it, and what it
                  would have changed.
                </p>
              </div>
              <Issues issues={issues} />
            </section>

            <Decisions />
          </>
        )}

        {!story.empty && <Method read={read} dataset={dataset} />}
      </main>

      <footer className="footer">
        <div>
          <p className="footer__label">Source</p>
          <p>
            {read.disclaimer || 'Filings supplied with the FileSure take-home project.'}{' '}
            Every figure here comes from that file. Nothing is estimated.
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
        {read.emptyReason} A company with no readable accounts has no story, so the page
        says so instead of drawing an empty chart.
      </p>
      <div className="empty-note">
        <p className="footer__label">What this page needs</p>
        <p>
          A list of filings with a form name and a date, and for each year an Accounts
          filing with revenue, profit and the unit they are written in.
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

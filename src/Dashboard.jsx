import React, { useEffect, useMemo, useRef, useState } from 'react';
import filed from './data/filings.json';
import empty from './data/fixtures/empty.js';
import messy from './data/fixtures/messy.js';
import long from './data/fixtures/long.js';
import { readFilings, fyShort } from './data/read.js';
import { findIssues } from './data/audit.js';
import { buildStory } from './data/story.js';
import MoneyChart from './components/MoneyChart.jsx';

const DATASETS = { filed, empty, messy, long };

const NAV = [
  ['/', 'The story'],
  ['/#years', 'Year by year'],
  ['/#numbers', 'Revenue and profit'],
  ['/#problems', 'The problems'],
  ['/#decisions', 'Decisions'],
  ['/#ai', 'How I built it'],
  ['/dashboard', 'Dashboard'],
];


const REDUCED = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Counts a figure up once on mount, keeping its prefix, suffix and decimals.
function CountUp({ value }) {
  const match = String(value).match(/^([^\d\u2212-]*)([\u2212-]?\d[\d,]*\.?\d*)(.*)$/);
  const [shown, setShown] = useState(() => (match && !REDUCED() ? null : value));

  useEffect(() => {
    if (!match || REDUCED()) {
      setShown(value);
      return undefined;
    }
    const [, prefix, digits, suffix] = match;
    const target = Number(digits.replace(/,/g, '').replace('\u2212', '-'));
    const decimals = (digits.split('.')[1] || '').length;
    const start = performance.now();
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - start) / 500);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      setShown(prefix + current.toFixed(decimals) + suffix);
      if (t < 1) frame = requestAnimationFrame(step);
      else setShown(value);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown === null ? value : shown}</>;
}

// Reveals a section once, the first time it comes into view.
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (REDUCED() || typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-in');
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return ref;
}

function inr(value) {
  const sign = value < 0 ? '−' : '';
  return `${sign}₹${(Math.abs(value) / 1e5).toFixed(1)} L`;
}

export default function Dashboard() {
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
  const revealChart = useReveal();
  const revealTable = useReveal();
  const revealIssues = useReveal();
  const filled = read.series.filter((year) => !year.missing);
  const flagged = filled.filter((year) => year.daysLate > 45 || year.corrected);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar__row">
          <a className="topbar__mark" href="/">
            A company&rsquo;s story
          </a>
          <p className="topbar__note">
            {read.filings.length === 0
              ? 'No filings on file'
              : `${read.filings.length} filings on file`}
            <span className="topbar__dot">·</span> MCA records, made up
          </p>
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
        </div>
        <nav className="topbar__nav" aria-label="Sections">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className={href === '/dashboard' ? 'is-here' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main className="dash">
        <div className="dash__head">
          <p className="eyebrow">{read.company || 'No company in this file'}</p>
          <h1 className="dash__title">Dashboard</h1>
        </div>

        {story.empty ? (
          <div className="dash__empty">
            <h2>There is nothing to show yet</h2>
            <p>
              {read.emptyReason} A company with no readable accounts has no figures, so this
              page says so instead of drawing empty cards.
            </p>
          </div>
        ) : (
          <>
            <div className="kpis">
              {story.stats.map((stat) => (
                <div className="kpi" key={stat.label}>
                  <p className="kpi__label">{stat.label}</p>
                  <p className="kpi__value">
                    <CountUp value={stat.value} />
                  </p>
                  <p className="kpi__note">{stat.note}</p>
                </div>
              ))}
              <div className="kpi kpi--warn">
                <p className="kpi__label">Flagged years</p>
                <p className="kpi__value">
                  <CountUp value={String(flagged.length)} />
                </p>
                <p className="kpi__note">
                  {flagged.length === 0
                    ? 'Nothing late or corrected'
                    : flagged.map((year) => fyShort(year.fy)).join(', ')}
                </p>
              </div>
            </div>

            <section className="dash__panel" ref={revealChart}>
              <h2 className="dash__h2">Revenue and profit</h2>
              <MoneyChart series={read.series} gapAsTick />
            </section>

            <section className="dash__panel" ref={revealTable}>
              <h2 className="dash__h2">Every year, as filed</h2>
              <div className="dash__tablewrap">
                <table className="dash__table">
                  <thead>
                    <tr>
                      <th scope="col">Year</th>
                      <th scope="col">Revenue</th>
                      <th scope="col">Profit</th>
                      <th scope="col">Margin</th>
                      <th scope="col">Filed</th>
                      <th scope="col">Flags</th>
                    </tr>
                  </thead>
                  <tbody>
                    {read.series.map((year) =>
                      year.missing ? (
                        <tr key={year.fy} className="is-missing">
                          <th scope="row">{fyShort(year.fy)}</th>
                          <td colSpan={5}>No accounts filed</td>
                        </tr>
                      ) : (
                        <tr key={year.fy}>
                          <th scope="row">{fyShort(year.fy)}</th>
                          <td>{inr(year.revenue)}</td>
                          <td className={year.profit < 0 ? 'is-negative' : undefined}>
                            {inr(year.profit)}
                          </td>
                          <td>{((year.profit / year.revenue) * 100).toFixed(1)}%</td>
                          <td>{year.filed.iso}</td>
                          <td>
                            {year.daysLate > 45 && (
                              <span className="tag tag--warn">{year.daysLate}d late</span>
                            )}
                            {year.corrected && <span className="tag tag--warn">unit fixed</span>}
                            {year.filedRevenue !== year.revenue && (
                              <span className="tag">as filed {inr(year.filedRevenue)}</span>
                            )}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="dash__panel" ref={revealIssues}>
              <h2 className="dash__h2">
                Data problems <span className="dash__count">{issues.length}</span>
              </h2>
              <p className="dash__hint">Open any row for what the file says and what was done.</p>
              <div className="dash__issues">
                {issues.map((issue) => (
                  <details key={issue.id} className="dash__issue">
                    <summary>
                      <span className={`tag tag--${issue.severity}`}>
                        {issue.severity === 'high'
                          ? 'Changes a figure'
                          : issue.severity === 'medium'
                            ? 'Changes a reading'
                            : 'Worth knowing'}
                      </span>
                      <span className="dash__issue-title">{issue.title}</span>
                    </summary>
                    <dl>
                      <div>
                        <dt>The file says</dt>
                        <dd>{issue.found}</dd>
                      </div>
                      <div>
                        <dt>What we did</dt>
                        <dd>{issue.handled}</dd>
                      </div>
                      <div>
                        <dt>What it changes</dt>
                        <dd>{issue.impact}</dd>
                      </div>
                    </dl>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div>
          <p className="footer__label">Source</p>
          <p>
            {read.disclaimer || 'Filings supplied with the FileSure take-home project.'} Every
            figure here comes from that file. Nothing is estimated.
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

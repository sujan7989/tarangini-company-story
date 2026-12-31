import React from 'react';

const LABEL = { high: 'Changes a figure', medium: 'Changes a reading', low: 'Worth knowing' };

export default function Issues({ issues }) {
  if (issues.length === 0) {
    return (
      <p className="issues__none">
        Nothing in this file contradicts itself. Every figure is used as filed.
      </p>
    );
  }

  return (
    <div className="issues">
      {issues.map((issue) => (
        <article className="issue" key={issue.id}>
          <header className="issue__head">
            <span className={`issue__tag issue__tag--${issue.severity}`}>
              {LABEL[issue.severity]}
            </span>
            <h3>{issue.title}</h3>
          </header>
          <dl className="issue__body">
            <div>
              <dt>What the file says</dt>
              <dd>{issue.found}</dd>
            </div>
            <div>
              <dt>Why it is a problem</dt>
              <dd>{issue.why}</dd>
            </div>
            <div>
              <dt>What we did</dt>
              <dd>{issue.handled}</dd>
            </div>
            <div>
              <dt>What it changes for you</dt>
              <dd>{issue.impact}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}

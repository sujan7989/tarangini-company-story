import React from 'react';
import { fyShort } from '../data/read.js';
import { describeFiling } from '../data/describe.js';
import { inrShort, percent, dateLong } from '../data/format.js';

export default function Timeline({ series }) {
  return (
    <ol className="timeline">
      {series.map((year) => (
        <li
          key={year.fy}
          id={`fy-${year.fy}`}
          className={`year${year.missing ? ' year--missing' : ''}`}
        >
          <div className="year__when">
            <p className="year__fy">{fyShort(year.fy)}</p>
            <p className="year__range">{year.fy}</p>
          </div>

          <div className="year__what">
            {year.missing ? (
              <p className="year__gap">
                No accounts filed for this year. The company was still on the
                register, and whatever it earned is not in this file.
              </p>
            ) : (
              <>
                <dl className="year__figures">
                  <div>
                    <dt>Revenue</dt>
                    <dd>{inrShort(year.revenue)}</dd>
                  </div>
                  <div>
                    <dt>Profit</dt>
                    <dd className={year.profit < 0 ? 'is-negative' : undefined}>
                      {inrShort(year.profit)}
                    </dd>
                  </div>
                  <div>
                    <dt>Margin</dt>
                    <dd>{percent((year.profit / year.revenue) * 100, 1)}</dd>
                  </div>
                </dl>
                <div className="year__chips">
                  <span className="chip">Filed {dateLong(year.filed.iso)}</span>
                  {year.daysLate > 45 && (
                    <span className="chip chip--warn">Late by {year.daysLate} days</span>
                  )}
                  {year.corrected && (
                    <span className="chip chip--warn">Unit read as ₹ crore</span>
                  )}
                  {year.filedRevenue !== year.revenue && (
                    <span className="chip chip--quiet">
                      Filed as {inrShort(year.filedRevenue)}
                    </span>
                  )}
                </div>
              </>
            )}

            {year.events.length > 0 && (
              <ul className="year__events">
                {year.events.map((event) => {
                  const described = describeFiling(event);
                  return (
                    <li key={`${event.id}-${event.form}`}>
                      <span>{described.text}</span>
                      <span className="year__event-date">{described.when}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

import React, { useEffect, useState } from 'react';
import { fyShort } from '../data/read.js';

function useNarrow() {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(max-width: 640px)');
    const update = () => setNarrow(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return narrow;
}

function chartMoney(value) {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 1e7) return `${sign}${(abs / 1e7).toFixed(1)} cr`;
  if (abs >= 1e5) return `${sign}${Math.round(abs / 1e5)} L`;
  return `${sign}${Math.round(abs / 1000)}k`;
}

// The chart is redrawn at a narrower width on a phone instead of being scaled
// down, so the year labels stay the same size on both screens.
function layout(series, width) {
  const band = (width - 16) / series.length;
  return {
    band,
    barW: Math.max(3, Math.min(56, band * 0.55)),
    labelEvery: Math.max(1, Math.ceil(38 / band)),
    showValues: band > 46,
  };
}

export default function MoneyChart({ series, gapAsTick = false }) {
  const narrow = useNarrow();
  if (series.length === 0) return null;

  return (
    <figure className="chart">
      <figcaption className="chart__legend">
        <span>
          <i className="key key--revenue" /> Revenue
        </span>
        <span>
          <i className="key key--profit" /> Profit
        </span>
        <span>
          <i className="key key--loss" /> Loss
        </span>
        <span>
          <i className="key key--corrected" /> Unit corrected
        </span>
      </figcaption>
      <RevenueChart series={series} narrow={narrow} gapAsTick={gapAsTick} />
      <ProfitChart series={series} narrow={narrow} />
    </figure>
  );
}

function RevenueChart({ series, narrow, gapAsTick }) {
  const W = narrow ? 380 : 780;
  const H = narrow ? 300 : 250;
  const top = 34;
  const bottom = 30;
  const plotH = H - top - bottom;
  const { band, barW, labelEvery, showValues } = layout(series, W);
  const max = Math.max(...series.filter((year) => !year.missing).map((year) => year.revenue), 1);
  const scale = plotH / max;

  return (
    <svg
      className="chart__svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Revenue by financial year"
    >
      <defs>
        <pattern id="hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#e7efe9" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#0e5c4a" strokeWidth="2" />
        </pattern>
      </defs>

      <line x1="0" y1={top + plotH} x2={W} y2={top + plotH} className="chart__axis" />
      <text x="0" y={top - 12} className="chart__axis-label">
        {chartMoney(max)}
      </text>

      {series.map((year, index) => {
        const x = 8 + index * band + (band - barW) / 2;
        const labelX = 8 + index * band + band / 2;
        const showLabel = index % labelEvery === 0 || index === series.length - 1;
        if (year.missing) {
          if (!gapAsTick) {
            return (
              <g key={year.fy}>
                <rect x={x} y={top} width={barW} height={plotH} className="chart__missing" rx="2" />
                {showLabel && (
                  <text x={labelX} y={H - 8} className="chart__year chart__year--missing">
                    {fyShort(year.fy)}
                  </text>
                )}
              </g>
            );
          }
          return (
            <g key={year.fy}>
              <line
                x1={x}
                x2={x + barW}
                y1={top + plotH}
                y2={top + plotH}
                className="chart__gap-tick"
              />
              <text x={labelX} y={top + plotH - 10} className="chart__gap-note">
                no accounts
              </text>
              {showLabel && (
                <text x={labelX} y={H - 8} className="chart__year chart__year--missing">
                  {fyShort(year.fy)}
                </text>
              )}
            </g>
          );
        }
        const height = Math.max(2, year.revenue * scale);
        return (
          <g
            key={year.fy}
            className="chart__bar-group"
            onClick={() =>
              document.getElementById(`fy-${year.fy}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
          >
            <title>{`${year.fy}: revenue ${chartMoney(year.revenue)}`}</title>
            <rect
              x={x}
              y={top + plotH - height}
              width={barW}
              height={height}
              rx="2"
              className={year.corrected ? 'chart__bar chart__bar--corrected' : 'chart__bar'}
              fill={year.corrected ? 'url(#hatch)' : undefined}
            />
            {showValues && (
              <text x={labelX} y={top + plotH - height - 8} className="chart__value">
                {chartMoney(year.revenue)}
              </text>
            )}
            {showLabel && (
              <text x={labelX} y={H - 8} className="chart__year">
                {fyShort(year.fy)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function ProfitChart({ series, narrow }) {
  const W = narrow ? 380 : 780;
  const H = narrow ? 220 : 190;
  const top = 16;
  const bottom = 34;
  const plotH = H - top - bottom;
  const { band, barW, labelEvery, showValues } = layout(series, W);
  const values = series.filter((year) => !year.missing).map((year) => year.profit);
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  const range = max - min || 1;
  const scale = plotH / range;
  const zeroY = top + max * scale;

  return (
    <svg
      className="chart__svg chart__svg--profit"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Profit by financial year"
    >
      <line x1="0" y1={zeroY} x2={W} y2={zeroY} className="chart__zero" />

      {series.map((year, index) => {
        const x = 8 + index * band + (band - barW) / 2;
        const labelX = 8 + index * band + band / 2;
        const showLabel = index % labelEvery === 0 || index === series.length - 1;
        if (year.missing) {
          return showLabel ? (
            <text key={year.fy} x={labelX} y={H - 10} className="chart__year chart__year--missing">
              {fyShort(year.fy)}
            </text>
          ) : null;
        }
        const height = Math.max(2, Math.abs(year.profit) * scale);
        const negative = year.profit < 0;
        return (
          <g
            key={year.fy}
            className="chart__bar-group"
            onClick={() =>
              document.getElementById(`fy-${year.fy}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            }
          >
            <title>{`${year.fy}: profit ${chartMoney(year.profit)}`}</title>
            <rect
              x={x}
              y={negative ? zeroY : zeroY - height}
              width={barW}
              height={height}
              rx="2"
              className={negative ? 'chart__bar chart__bar--loss' : 'chart__bar chart__bar--profit'}
            />
            {showValues && (
              <text
                x={labelX}
                y={negative ? zeroY + height + 12 : zeroY - height - 6}
                className={negative ? 'chart__value chart__value--loss' : 'chart__value'}
              >
                {chartMoney(year.profit)}
              </text>
            )}
            {showLabel && (
              <text x={labelX} y={H - 10} className="chart__year">
                {fyShort(year.fy)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

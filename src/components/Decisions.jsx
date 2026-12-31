import React from 'react';

const DECISIONS = [
  {
    n: '01',
    title: 'Two charts, not one',
    body: 'Profit is about 9% of revenue. On one scale it disappears. Revenue sits above the line, profit below it, same years underneath, so both stay readable without doing sums in your head.',
  },
  {
    n: '02',
    title: 'The findings sit on the page',
    body: 'Not in a README. A CA wants the reason next to the number, and a reader who never opens the code still needs to know a figure was corrected.',
  },
  {
    n: '03',
    title: 'Nothing is fixed quietly',
    body: 'Every correction is a finding, and the year it touches is marked on the chart and on the card. If the page changed a number, it says so where the number is.',
  },
];

const NOT_DONE = [
  ['No database, no API', 'It is one fixed file. A server would be furniture.'],
  ['No chart library', 'I could not explain it on a call, so the charts are about 60 lines of SVG.'],
  ['No invisible cleaning', 'Any change the reader cannot see is a change they cannot check.'],
];

export default function Decisions() {
  return (
    <>
      <section className="section" id="decisions">
        <div className="section__head">
          <h2>Three decisions</h2>
          <p>What I chose, and what each choice buys the reader.</p>
        </div>
        <ol className="decisions">
          {DECISIONS.map((d) => (
            <li key={d.n}>
              <span className="decisions__n">{d.n}</span>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section section--tight" id="not-done">
        <div className="section__head">
          <h2>What I did not build</h2>
        </div>
        <ul className="notdone">
          {NOT_DONE.map(([title, body]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section section--tight" id="ai">
        <div className="section__head">
          <h2>How I steered the AI</h2>
        </div>
        <div className="ai">
          <p>
            I built this with my assistant in one evening. The whole conversation and the
            build log are in the repository, in <code>ai-chats/</code>.
          </p>
          <p>
            The first thing I asked for was not code. I wanted the brief read properly and
            the problems in the data listed before anything was drawn, because the problems
            are the task.
          </p>
          <p>
            It got things wrong. The first version was bad on a phone: the chart was just
            scaled down and the year labels were unreadable. I only caught it because I
            opened it on my phone, so I had it redrawn at the narrow size instead of
            shrunk. The duplicate filing showed both dates the same way, so you could not
            see the point at all; now it shows them exactly as written in the file.
          </p>
        </div>
      </section>

      <section className="section section--tight" id="unresolved">
        <div className="unresolved">
          <p className="footer__label">Still unresolved</p>
          <h3>A loan that is repaid before it is even registered</h3>
          <p>
            The file gives a repayment date earlier than the creation date. One of them is
            wrong. I am not going to pretend I know which, so the page says that and leaves
            both dates where they are.
          </p>
        </div>
      </section>
    </>
  );
}

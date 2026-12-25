import { useRef, useState } from 'react'
import { loadReport, type Report } from './report'
import './App.css'

export default function App() {
  const [block, setBlock] = useState<number>()
  const [report, setReport] = useState<Report>()
  const [discarded, setDiscarded] = useState<number>()
  const latest = useRef(0)

  async function open(next: number) {
    const request = ++latest.current
    setBlock(next)
    setReport(undefined)
    setDiscarded(undefined)
    const reply = await loadReport(next)
    if (request !== latest.current) return setDiscarded(next)
    setReport(reply)
  }

  return (
    <main>
      <p className="eyebrow">Local chain 31337</p>
      <h1>Wallet activity review</h1>
      <nav>
        {[40, 41, 42].map((n) => (
          <button
            key={n}
            className={n === block ? 'on' : ''}
            onClick={() => open(n)}
          >
            Block {n}
          </button>
        ))}
      </nav>
      {block && (
        <section className={report?.review ? 'card flag' : 'card'}>
          <h2>Report for block {block}</h2>
          {report ? (
            <dl>
              <div>
                <dt>Transfers on chain</dt>
                <dd>{report.count}</dd>
              </div>
              <div>
                <dt>Score</dt>
                <dd>{report.score ?? 'missing'}</dd>
              </div>
              <div>
                <dt>Decision</dt>
                <dd>{report.review ? 'Needs review' : 'No review needed'}</dd>
              </div>
              <div>
                <dt>Model</dt>
                <dd>{report.version}</dd>
              </div>
            </dl>
          ) : (
            <p className="wait">Reading…</p>
          )}
        </section>
      )}
      {discarded && (
        <p className="note">Late reply for block {discarded} discarded</p>
      )}
    </main>
  )
}

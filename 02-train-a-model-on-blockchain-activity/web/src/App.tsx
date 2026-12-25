import { useEffect, useState } from 'react'
import { loadReports, type Report } from './report'

export default function App() {
  const [reports, setReports] = useState<Report[]>([])
  const [problem, setProblem] = useState('')

  useEffect(() => {
    loadReports()
      .then(setReports)
      .catch((error: Error) => setProblem(error.message))
  }, [])

  return (
    <main className="mx-auto max-w-4xl p-10">
      <p className="font-mono text-sm text-cyan-700">Local chain 31337</p>
      <h1 className="mt-1 text-4xl font-bold">Two wallets, one question</h1>
      {problem && (
        <p className="mt-6 rounded-xl bg-rose-100 p-4 text-rose-800">{problem}</p>
      )}
      <section className="mt-8 grid grid-cols-2 gap-6">
        {reports.map((report) => (
          <article
            key={report.wallet}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
          >
            <h2 className="font-mono text-slate-500">
              {report.wallet.slice(0, 6)}…{report.wallet.slice(-4)}
            </h2>
            <p className="mt-4 text-2xl font-semibold">
              {report.count} transfers
            </p>
            <p className="text-lg text-slate-600">to {report.peers} people</p>
            <div className="mt-6 h-3 rounded-full bg-slate-100">
              <div
                className={`h-3 rounded-full ${
                  report.review ? 'bg-violet-600' : 'bg-emerald-500'
                }`}
                style={{ width: `${report.score * 100}%` }}
              />
            </div>
            <p className="mt-2 flex justify-between text-sm text-slate-500">
              <span>Score {report.score}</span>
              <span>Limit {report.limit}</span>
            </p>
            <p
              className={`mt-6 rounded-xl p-3 text-center font-semibold ${
                report.review
                  ? 'bg-violet-100 text-violet-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {report.review ? 'Needs review' : 'No review needed'}
            </p>
            <p className="mt-3 text-center text-sm text-slate-400">
              Decided by {report.version}
            </p>
          </article>
        ))}
      </section>
    </main>
  )
}

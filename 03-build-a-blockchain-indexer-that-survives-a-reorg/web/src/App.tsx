import { useEffect, useState } from 'react'
import { loadActivity, type Activity } from './activity'

const short = (text: string) => `${text.slice(0, 6)}…${text.slice(-4)}`

export default function App() {
  const [activity, setActivity] = useState<Activity>()
  const [problem, setProblem] = useState('')

  useEffect(() => {
    const refresh = () =>
      loadActivity()
        .then((news) => {
          setActivity(news)
          setProblem('')
        })
        .catch((error: Error) => setProblem(error.message))
    refresh()
    const timer = setInterval(refresh, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="mx-auto max-w-4xl p-10">
      <p className="font-mono text-sm text-cyan-700">Local chain 31337</p>
      <h1 className="mt-1 text-4xl font-bold">Every payment, still true</h1>
      {problem && (
        <p className="mt-6 rounded-xl bg-rose-100 p-4 text-rose-800">{problem}</p>
      )}

      <section className="mt-8 grid grid-cols-6 gap-3">
        {activity?.blocks.map((block) => (
          <article
            key={block.hash}
            style={{
              gridColumn: block.number - activity.blocks[0].number + 1,
              gridRow: block.live ? 1 : 'auto',
            }}
            className={`rounded-xl border-2 p-3 ${
              block.live
                ? 'border-cyan-500 bg-white shadow-lg'
                : 'border-dashed border-rose-300 bg-rose-50 text-rose-400'
            }`}
          >
            <p className="text-2xl font-bold">{block.number}</p>
            <p className="font-mono text-xs">{block.hash.slice(0, 10)}</p>
            <p className="mt-2 text-sm font-semibold">
              {block.live ? 'On chain' : 'Replaced'}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid grid-cols-2 gap-6">
        {activity?.wallets.map((wallet) => (
          <article
            key={wallet.wallet}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg"
          >
            <h2 className="font-mono text-slate-500">{short(wallet.wallet)}</h2>
            <p className="mt-2 text-xl font-semibold">
              {wallet.count} payments to {wallet.peers} people
            </p>
            <p
              className={`mt-4 flex justify-between rounded-xl p-3 font-semibold ${
                wallet.review
                  ? 'bg-violet-100 text-violet-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              <span>{wallet.review ? 'Needs review' : 'No review needed'}</span>
              <span>{wallet.score}</span>
            </p>
          </article>
        ))}
      </section>

      <table className="mt-8 w-full overflow-hidden rounded-2xl bg-white text-left shadow-lg">
        <thead className="bg-slate-900 text-white">
          <tr>
            <th className="p-3">Time</th>
            <th>Block</th>
            <th>From</th>
            <th>To</th>
          </tr>
        </thead>
        <tbody className="font-mono text-sm">
          {activity?.payments.map((payment) => (
            <tr
              key={`${payment.block}-${payment.position}`}
              className={
                payment.live ? '' : 'bg-rose-50 text-rose-400 line-through'
              }
            >
              <td className="p-3">
                {new Date(payment.time * 1000).toLocaleTimeString()}
              </td>
              <td>{payment.number}</td>
              <td>{short(payment.sender)}</td>
              <td>{short(payment.receiver)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}

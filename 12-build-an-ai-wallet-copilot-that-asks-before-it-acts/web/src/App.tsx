import { useEffect, useState } from 'react'
import { loadActivity, type Activity } from './activity'
import Assistant from './Assistant'
import Network from './Network'

const short = (text: string) => `${text.slice(0, 6)}…${text.slice(-4)}`

export default function App() {
  const [activity, setActivity] = useState<Activity>()
  const [problem, setProblem] = useState('')
  const [cloud, setCloud] = useState(false)

  useEffect(() => {
    const refresh = () =>
      loadActivity(cloud)
        .then((news) => {
          setActivity(news)
          setProblem('')
        })
        .catch((error: Error) => setProblem(error.message))
    refresh()
    const timer = setInterval(refresh, 1000)
    return () => clearInterval(timer)
  }, [cloud])

  const scored = new Set(activity?.wallets.map((wallet) => wallet.wallet))
  const unscored = new Set(
    activity?.edges
      .map((edge) => edge.receiver)
      .filter((wallet) => !scored.has(wallet)),
  )

  return (
    <main className="mx-auto max-w-4xl p-10">
      <p className="font-mono text-sm text-cyan-700">Local chain 31337</p>
      <h1 className="mt-1 text-4xl font-bold">Wallet risk scanner</h1>
      {activity && (
        <p className="mt-2 text-slate-600">
          Blocks {activity.seen.first} to {activity.seen.last}, newest at{' '}
          {new Date(activity.seen.time * 1000).toLocaleTimeString()}. Last hour
          only.
        </p>
      )}
      <label className="mt-4 flex items-center gap-2 text-slate-600">
        <input
          type="checkbox"
          checked={cloud}
          onChange={(event) => setCloud(event.target.checked)}
        />
        If the local model is down, the cloud may explain the numbers
      </label>
      {problem && (
        <p className="mt-6 rounded-xl bg-rose-100 p-4 text-rose-800">{problem}</p>
      )}

      <Assistant />

      {activity && (
        <Network
          edges={activity.edges}
          flagged={activity.wallets
            .filter((wallet) => wallet.review)
            .map((wallet) => wallet.wallet)}
        />
      )}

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
            <ul className="mt-4 space-y-2">
              {Object.entries(wallet.reasons).map(([reason, points]) => (
                <li key={reason} className="flex items-center gap-3">
                  <span className="w-20 text-slate-500">{reason}</span>
                  <span
                    className={`h-3 rounded-full ${
                      points < 0 ? 'bg-emerald-400' : 'bg-violet-400'
                    }`}
                    style={{ width: Math.abs(points) * 8 }}
                  />
                  <span className="font-mono">{points}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-slate-500">
              {wallet.points} points in total
            </p>
            <p className="mt-3 rounded-xl bg-cyan-50 p-3 text-sm text-cyan-900">
              {wallet.sentence ??
                wallet.stopped ??
                'No checked explanation for this wallet.'}
            </p>
            {wallet.where && (
              <p className="mt-1 text-xs text-slate-400">
                Written by the {wallet.where} model in {wallet.seconds} s
              </p>
            )}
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

      {unscored.size > 0 && (
        <p className="mt-8 rounded-2xl bg-slate-100 p-5 text-slate-600">
          {unscored.size} wallets only received payments. With nothing sent, the
          model has nothing to read: not enough history, which is not the same
          as a low score.
        </p>
      )}
    </main>
  )
}

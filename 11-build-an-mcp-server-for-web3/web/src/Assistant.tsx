import { useState, type FormEvent } from 'react'
import { askDocs, type Reply } from './activity'

export default function Assistant() {
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState<Reply>()
  const [busy, setBusy] = useState(false)

  const send = (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    askDocs(question)
      .then(setReply)
      .catch((error: Error) =>
        setReply({ answer: null, problem: error.message, sources: [] }),
      )
      .finally(() => setBusy(false))
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
      <h2 className="text-2xl font-bold">Ask the contract's docs</h2>
      <form onSubmit={send} className="mt-4 flex gap-3">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Can anyone call record?"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2"
        />
        <button
          disabled={busy}
          className="rounded-xl bg-violet-600 px-5 py-2 font-semibold text-white"
        >
          {busy ? 'Reading…' : 'Ask'}
        </button>
      </form>
      {reply && (
        <div className="mt-5">
          <p
            className={`rounded-xl p-4 ${
              reply.answer ? 'bg-cyan-50 text-cyan-900' : 'bg-rose-100 text-rose-800'
            }`}
          >
            {reply.answer ?? reply.problem}
          </p>
          <ul className="mt-3 space-y-2">
            {reply.sources.map((source) => (
              <li key={source.id} className="rounded-xl bg-slate-100 p-3 text-sm">
                <span className="font-mono text-violet-700">
                  {source.id === 'chain' ? 'live from the chain' : source.id}
                </span>
                <p className="mt-1 text-slate-600">{source.text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

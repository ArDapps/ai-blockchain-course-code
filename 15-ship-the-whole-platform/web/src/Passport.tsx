import { useState, type ChangeEvent } from 'react'
import { hexToBytes, sha256, type Hex } from 'viem'
import { find, type Check } from './registry.ts'

const MAKER = '0xdD2FD4581271e230360230F9337D5c0430Bf44C0'

function Card({ name, print, entry }: Check) {
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-lg">
      <div className="p-6">
        <h2 className="text-xl font-bold">{name}</h2>
        <div className="mt-4 grid grid-cols-8 gap-1">
          {[...hexToBytes(print)].map((byte, place) => (
            <div
              key={place}
              className="h-8 rounded-md"
              style={{ backgroundColor: `hsl(${byte * 1.4} 80% 55%)` }}
            />
          ))}
        </div>
        <p className="mt-4 font-mono text-sm break-all text-slate-500">{print}</p>
      </div>
      {entry ? (
        <div
          className={`p-6 ${
            entry.maker === MAKER
              ? 'bg-emerald-100 text-emerald-900'
              : 'bg-amber-100 text-amber-900'
          }`}
        >
          <p className="text-lg font-bold">{entry.title}</p>
          <p className="mt-2">
            Signed by {entry.maker === MAKER ? 'our maker' : 'a stranger'}
          </p>
          <p className="font-mono text-sm break-all">{entry.maker}</p>
          <p className="mt-2">{new Date(entry.time * 1000).toLocaleString('en-GB')}</p>
        </div>
      ) : (
        <div className="bg-rose-100 p-6 text-rose-900">
          <p className="text-lg font-bold">Not in the registry</p>
          <p className="mt-2">Nobody has registered this fingerprint.</p>
        </div>
      )}
    </article>
  )
}

export default function Passport() {
  const [checks, setChecks] = useState<Check[]>([])
  const [problem, setProblem] = useState('')
  const [proving, setProving] = useState(false)

  const work = (job: () => Promise<void>) => {
    setProblem('')
    job().catch((error: Error) => setProblem(error.message.split('\n')[0]))
  }

  const add = async (name: string, print: Hex) => {
    const entry = await find(print)
    setChecks((all) => [...all, { name, print, entry }])
  }

  const choose = (event: ChangeEvent<HTMLInputElement>) =>
    work(async () => {
      const file = event.target.files?.[0]
      if (!file) return
      const content = await file.arrayBuffer()
      await add(file.name, sha256(new Uint8Array(content)))
    })

  const ask = () =>
    work(async () => {
      const response = await fetch('/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chain: 31337, count: 8, peers: 8 }),
      })
      if (!response.ok) throw new Error(`Service: ${response.status}`)
      const { score, model } = await response.json()
      await add(`Answer: score ${score}`, model)
    })

  const prove = () =>
    work(async () => {
      setProving(true)
      try {
        const answer = await fetch('/prove', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chain: 31337, count: 8, peers: 8 }),
        })
        if (!answer.ok) throw new Error(`Service: ${answer.status}`)
        const checked = await fetch('/check', {
          method: 'POST',
          body: await answer.blob(),
        })
        const result = await checked.json()
        if (!checked.ok) throw new Error(result.detail)
        if (result.payments !== 8 || result.people !== 8)
          throw new Error('This proof answers another question')
        await add(`Proved: score ${result.score}`, result.program)
      } finally {
        setProving(false)
      }
    })

  return (
    <main className="mx-auto max-w-4xl p-8">
      <p className="font-mono text-sm text-cyan-700">Local chain 31337</p>
      <h1 className="mt-1 text-4xl font-bold">Which model is this?</h1>
      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-lg">
        <input
          type="file"
          onChange={choose}
          className="flex-1 file:mr-4 file:rounded-xl file:bg-violet-600 file:px-5
            file:py-3 file:font-semibold file:text-white"
        />
        <button
          onClick={ask}
          className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white"
        >
          Ask the service
        </button>
        <button
          onClick={prove}
          disabled={proving}
          className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white
            disabled:animate-pulse"
        >
          {proving ? 'Proving…' : 'Ask for a proof'}
        </button>
      </div>
      {problem && (
        <p className="mt-6 rounded-xl bg-amber-100 p-4 text-amber-900">{problem}</p>
      )}
      <section className="mt-6 grid grid-cols-2 items-start gap-6">
        {checks.map((check, place) => (
          <Card key={place} {...check} />
        ))}
      </section>
    </main>
  )
}

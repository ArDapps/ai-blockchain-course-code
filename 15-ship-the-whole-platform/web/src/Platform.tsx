import { useEffect, useState } from 'react'
import { reader } from './chain.ts'

interface Part {
  name: string
  about: string
  up?: boolean
  says?: string
}

const pages = [
  { href: '/scanner', name: 'Wallet risk scanner', about: 'Who pays whom, and who needs a look' },
  { href: '/copilot', name: 'Wallet copilot', about: 'Drafts a payment. You approve it' },
  { href: '/passport', name: 'Model passport', about: 'Which model was it? With a proof' },
]

async function ask(path: string) {
  const reply = await fetch(path)
  if (!reply.ok) throw new Error(`${path}: ${reply.status}`)
  return reply.json()
}

async function look(): Promise<Part[]> {
  const [block, registry, parts, health] = await Promise.allSettled([
    reader.getBlockNumber({ cacheTime: 0 }),
    ask('/registry'),
    ask('/parts'),
    ask('/health'),
  ])
  const alive = parts.status === 'fulfilled' ? parts.value : {}
  const models = health.status === 'fulfilled' ? health.value : {}
  return [
    {
      name: 'Chain', about: 'Our local network, 31337',
      up: block.status === 'fulfilled',
      says: block.status === 'fulfilled' ? `block ${block.value}` : undefined,
    },
    {
      name: 'Contracts', about: 'Activity log, oracle, registry',
      up: registry.status === 'fulfilled',
    },
    { name: 'Indexer', about: 'Copies every block into SQLite', up: alive.indexer },
    { name: 'Worker', about: 'Signs answers for the oracle', up: alive.worker },
    {
      name: 'Service', about: 'The model, its proofs, the gateway',
      up: health.status === 'fulfilled',
    },
    {
      name: 'Checker', about: 'Checks proofs. Trusts nobody',
      up: parts.status === 'fulfilled',
    },
    { name: 'Ollama', about: 'The language model, outside Docker', up: models.local },
  ]
}

export default function Platform() {
  const [parts, setParts] = useState<Part[]>([])

  useEffect(() => {
    const refresh = () => look().then(setParts)
    refresh()
    const timer = setInterval(refresh, 2000)
    return () => clearInterval(timer)
  }, [])

  const running = parts.filter((part) => part.up).length

  return (
    <main className="mx-auto max-w-5xl p-10">
      <p className="font-mono text-sm text-cyan-700">Local chain 31337</p>
      <h1 className="mt-1 text-4xl font-bold">The whole platform</h1>
      <p className="mt-2 text-slate-600">
        {running} of {parts.length} parts are running
      </p>

      <section className="mt-8 grid grid-cols-3 gap-5">
        {pages.map((page) => (
          <a
            key={page.href}
            href={page.href}
            className="rounded-2xl bg-slate-900 p-6 text-white shadow-lg hover:bg-cyan-800"
          >
            <h2 className="text-xl font-semibold">{page.name}</h2>
            <p className="mt-2 text-slate-300">{page.about}</p>
          </a>
        ))}
      </section>

      <section className="mt-8 grid grid-cols-4 gap-5">
        {parts.map((part) => (
          <article
            key={part.name}
            className={`rounded-2xl border-t-4 bg-white p-5 shadow-lg ${
              part.up ? 'border-emerald-500' : 'border-rose-500'
            }`}
          >
            <h2 className="text-lg font-semibold">{part.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{part.about}</p>
            <p className={`mt-4 font-semibold ${part.up ? 'text-emerald-700' : 'text-rose-700'}`}>
              {part.up ? `Running${part.says ? `, ${part.says}` : ''}` : 'Not running'}
            </p>
          </article>
        ))}
      </section>
    </main>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { BaseError, formatEther, type Address } from 'viem'
import { reader, receiptOf, tryOut, type Receipt } from './chain.ts'
import {
  check,
  contacts,
  fingerprint,
  propose,
  type Draft,
} from './draft.ts'
import { addNetwork, connect, send } from './wallet.ts'

const eth = (value: bigint) =>
  `${Number(formatEther(value)).toFixed(6)} ETH`

export default function Copilot() {
  const [sentence, setSentence] = useState('')
  const [draft, setDraft] = useState<Draft>()
  const [approval, setApproval] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [network, setNetwork] = useState(false)
  const [account, setAccount] = useState<Address>()
  const [receipt, setReceipt] = useState<Receipt>()
  const [block, setBlock] = useState<bigint>()

  useEffect(
    () =>
      reader.watchBlockNumber({
        emitOnBegin: true,
        onBlockNumber: setBlock,
      }),
    [],
  )

  const work = (job: () => Promise<void>) => {
    setBusy(true)
    setProblem('')
    job()
      .catch((error: Error) =>
        setProblem(
          error instanceof BaseError ? error.shortMessage : error.message,
        ),
      )
      .finally(() => setBusy(false))
  }

  const add = () =>
    work(async () => {
      await addNetwork()
      setNetwork(true)
    })

  const join = () => work(async () => setAccount(await connect()))

  const write = (event: FormEvent) => {
    event.preventDefault()
    if (!account) return setProblem('Connect your wallet first.')
    work(async () => {
      setDraft(undefined)
      setReceipt(undefined)
      const proposal = await propose(sentence)
      const payment = { from: account, ...check(sentence, proposal) }
      setDraft({
        ...payment,
        ...(await tryOut(payment)),
        name: proposal.to,
        why: proposal.why,
      })
    })
  }

  const approved = draft && approval === fingerprint(draft)

  const pay = () =>
    work(async () => {
      if (!draft) return
      setApproval('')
      setReceipt(await receiptOf(await send(draft, approval), draft))
      setDraft(undefined)
    })

  return (
    <main className="mx-auto max-w-3xl p-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="font-mono text-sm text-cyan-700">
            Local chain 31337, block {String(block ?? '…')}
          </p>
          <h1 className="mt-1 text-4xl font-bold">Wallet copilot</h1>
        </div>
        {account ? (
          <p
            className="rounded-full bg-emerald-100 px-4 py-2
              font-mono text-emerald-800"
          >
            {account.slice(0, 6)}…{account.slice(-4)}
          </p>
        ) : (
          <button
            onClick={network ? join : add}
            className="rounded-xl bg-slate-900 px-5 py-2
              font-semibold text-white"
          >
            {network ? 'Connect MetaMask' : 'Add the local network'}
          </button>
        )}
      </header>

      <form
        onSubmit={write}
        className="mt-6 flex gap-3 rounded-2xl bg-white p-3 shadow-lg"
      >
        <input
          value={sentence}
          onChange={(event) => setSentence(event.target.value)}
          placeholder="Send 0.5 ETH to Sara for the design work"
          className="flex-1 rounded-xl px-4 py-3 text-lg"
        />
        <button
          disabled={busy}
          className="rounded-xl bg-violet-600 px-5 py-2
            font-semibold text-white disabled:opacity-30"
        >
          {busy ? 'Working…' : 'Write a draft'}
        </button>
      </form>

      <ul className="mt-3 flex gap-2 text-sm">
        {Object.entries(contacts).map(([name, address]) => (
          <li
            key={name}
            className="rounded-full bg-white px-4 py-2 text-slate-600"
          >
            <b className="text-violet-700 capitalize">{name}</b>{' '}
            {address.slice(0, 6)}…
          </li>
        ))}
      </ul>

      {problem && (
        <p className="mt-6 rounded-xl bg-rose-100 p-4 text-rose-800">
          {problem}
        </p>
      )}

      {draft && (
        <section
          className="mt-6 overflow-hidden rounded-2xl bg-white shadow-lg"
        >
          <div
            className="bg-linear-to-r from-violet-600 to-cyan-600
              p-6 text-white"
          >
            <p className="text-sm">A draft. Nothing is sent.</p>
            <p className="mt-2 text-4xl font-bold">
              {formatEther(draft.value)} ETH
            </p>
            <p className="mt-2 text-lg">to {draft.name}</p>
            <p className="font-mono">{draft.to}</p>
          </div>
          <dl className="space-y-2 p-6">
            {Object.entries({
              From: draft.from,
              'Fee, at most': eth(draft.fee),
              'Your balance now': eth(draft.balance),
              'And after it': eth(
                draft.balance - draft.value - draft.fee,
              ),
              Fingerprint: `${fingerprint(draft).slice(0, 18)}…`,
              "The model's note": draft.why,
            }).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-mono text-sm">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex gap-3 p-6">
            <button
              onClick={() => setApproval(fingerprint(draft))}
              className={`flex-1 rounded-xl px-5 py-3 font-semibold ${
                approved
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-900 text-white'
              }`}
            >
              {approved ? 'Approved' : 'I checked it, approve'}
            </button>
            <button
              onClick={pay}
              disabled={!approved || busy}
              className="flex-1 rounded-xl bg-violet-600 px-5 py-3
                font-semibold text-white disabled:opacity-30"
            >
              Send with MetaMask
            </button>
          </div>
        </section>
      )}

      {receipt && (
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-lg">
          <h2 className="text-2xl font-bold">
            Sent, in block {String(receipt.block)}
          </h2>
          {receipt.rows.map((row) => (
            <div key={row.address} className="mt-4">
              <p className="font-mono text-sm text-slate-500">
                {row.address}
              </p>
              <p className="text-lg font-semibold">
                {eth(row.before)} → {eth(row.after)}
              </p>
            </div>
          ))}
          <p
            className={`mt-4 rounded-xl p-4 ${
              receipt.same
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {receipt.same
              ? 'The chain has exactly the payment you approved.'
              : 'The chain has a different payment!'}
          </p>
        </section>
      )}
    </main>
  )
}

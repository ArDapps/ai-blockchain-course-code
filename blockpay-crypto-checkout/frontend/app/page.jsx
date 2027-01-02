'use client'
import { useState, useEffect } from 'react'
import { BrowserProvider, Contract, formatEther, id } from 'ethers'
import config from '../contract.json'

const api = process.env.NEXT_PUBLIC_API || 'http://localhost:4000'

export default function Page() {
  const [account, setAccount] = useState('')
  const [ref, setRef] = useState('')
  const [state, setState] = useState('')
  const [hash, setHash] = useState('')
  const [note, setNote] = useState('Connect a test wallet')
  const [busy, setBusy] = useState(false)
  const [rows, setRows] = useState([])
  const [stats, setStats] = useState({ count: '0', total: '0' })

  useEffect(() => {
    refresh().catch(() => setNote('API offline · the chain still works'))
    const reset = () => {
      setAccount('')
      setState('')
      setNote('Reconnect your wallet')
    }
    const wallet = window.ethereum
    wallet?.on('accountsChanged', reset)
    wallet?.on('chainChanged', reset)
    return () => {
      wallet?.removeListener('accountsChanged', reset)
      wallet?.removeListener('chainChanged', reset)
    }
  }, [])

  async function refresh() {
    const recent = await fetch(api + '/api/activity')
    const totals = await fetch(api + '/api/stats')
    if (!recent.ok || !totals.ok) throw Error('API unavailable')
    setRows(await recent.json())
    setStats(await totals.json())
  }

  async function sync(h) {
    const result = await fetch(api + '/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hash: h }),
    })
    if (result.status !== 200) throw Error(await result.text())
    await refresh()
    setNote('Receipt verified · dashboard updated')
  }

  async function run(action) {
    setBusy(true)
    let confirmed = false
    try {
      if (action === 'Sync') return await sync(hash.trim())
      if (!window.ethereum) throw Error('Install MetaMask')
      const provider = new BrowserProvider(window.ethereum)
      const { chainId } = await provider.getNetwork()
      if (Number(chainId) !== config.chain)
        throw Error('Switch to chain ' + config.chain)
      const signer = await provider.getSigner()
      const who = await signer.getAddress()
      setAccount(who)
      if (action === 'Connect') return setNote('Connected')
      if (who !== account) throw Error('Account changed · check it')
      if (!ref.trim()) throw Error('Enter a reference')

      const key = id(ref.trim())
      const c = new Contract(config.address, config.abi, signer)
      const read = async () =>
        setState(await c.paid(key) ? 'Paid' : 'Unpaid')
      if (action === 'Check') {
        await read()
        return setNote('Read from the contract')
      }
      setNote('Review it in your wallet')
      const tx = await c.pay(key, { value: await c.price() })
      setHash(tx.hash)
      setNote('Pending')
      await tx.wait()
      confirmed = true
      await read()
      await sync(tx.hash)
    } catch (err) {
      setNote(confirmed ? 'Paid · but not synced. Press Sync'
        : err.reason || err.shortMessage || err.message)
    } finally {
      setBusy(false)
    }
  }

  return <main className="max-w-3xl mx-auto p-6">
    <header className="flex justify-between items-center">
      <h1 className="text-5xl font-bold">BlockPay</h1>
      <small>TEST ONLY · CHAIN {config.chain}</small>
    </header>

    <section>
      <div className="flex justify-between text-3xl font-bold">
        <h2>Motion kit</h2>
        <p>0.001 ETH</p>
      </div>
      <hr />
      <button disabled={busy} onClick={() => run('Connect')}>Connect</button>
      <p className="font-mono my-4">{account}</p>
      <small>ORDER REFERENCE</small>
      <input value={ref} disabled={busy} placeholder="B-104"
        onChange={(e) => { setRef(e.target.value); setState('') }} />
      {state && <b className={'stamp ' + state}>{state}</b>}
      <button disabled={busy || !account}
        onClick={() => run('Check')}>Check</button>
      <button disabled={busy || !account}
        onClick={() => run('Pay')}>Pay</button>
      <p role="status" className="my-5">{note}</p>
      <hr />
      <small>TRANSACTION HASH</small>
      <input value={hash} disabled={busy} placeholder="0x…"
        onChange={(e) => setHash(e.target.value)} />
      <button disabled={busy || !hash}
        onClick={() => run('Sync')}>Sync</button>
      {config.chain === 11155111 && hash &&
        <a href={'https://sepolia.etherscan.io/tx/' + hash}>View receipt</a>}
    </section>

    <section>
      <small>INDEXED PAYMENTS</small>
      <div className="flex justify-between text-3xl font-bold my-3">
        <h2>Sales: {stats.count}</h2>
        <p>{formatEther(stats.total)} ETH</p>
      </div>
      <ul>{rows.map((r) => <li key={r.hash} className="my-4">
        {formatEther(r.wei)} ETH · block {r.block_no}
        <p className="font-mono text-xs">{r.actor}<br />{r.hash}</p>
      </li>)}</ul>
    </section>
  </main>
}

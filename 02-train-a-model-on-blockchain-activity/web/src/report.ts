import { createPublicClient, http, type Abi, type Address } from 'viem'
import { hardhat } from 'viem/chains'
import contract from './contract.json' with { type: 'json' }

const chain = createPublicClient({ chain: hardhat, transport: http() })

export interface Report {
  wallet: string
  count: number
  peers: number
  score: number
  limit: number
  review: boolean
  version: string
}

async function read(functionName: string, wallet: string) {
  const total = await chain.readContract({
    address: contract.address as Address,
    abi: contract.abi as Abi,
    functionName,
    args: [wallet],
  })
  return Number(total)
}

async function loadReport(wallet: string): Promise<Report> {
  const count = await read('transfers', wallet)
  const peers = await read('peers', wallet)
  const response = await fetch('/review', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chain: hardhat.id, count, peers }),
  })
  if (!response.ok) throw new Error(`Review service: ${response.status}`)
  return { wallet, count, peers, ...(await response.json()) }
}

export const loadReports = () => Promise.all(contract.wallets.map(loadReport))

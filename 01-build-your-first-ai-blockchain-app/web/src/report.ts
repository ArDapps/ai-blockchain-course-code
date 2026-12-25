import { createPublicClient, http, type Abi, type Address } from 'viem'
import { hardhat } from 'viem/chains'
import contract from './contract.json' with { type: 'json' }

const chain = createPublicClient({
  chain: hardhat,
  transport: http('http://127.0.0.1:8545'),
})

export interface Report {
  block: number
  count: number
  score?: number
  review: boolean
  version: string
}

export async function loadReport(block: number): Promise<Report> {
  const total = await chain.readContract({
    address: contract.address as Address,
    abi: contract.abi as Abi,
    functionName: 'transfers',
    args: [contract.wallet],
    blockNumber: BigInt(block),
  })
  const count = Number(total)
  const response = await fetch('/review', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chain: hardhat.id, block, count }),
  })
  if (!response.ok) throw new Error(`Review service: ${response.status}`)
  return { count, ...(await response.json()) }
}

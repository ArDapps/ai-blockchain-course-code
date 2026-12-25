import { createPublicClient, http, type Hash } from 'viem'
import { hardhat } from 'viem/chains'
import { fingerprint, type Payment } from './draft.ts'

export const reader = createPublicClient({
  chain: hardhat,
  transport: http('http://127.0.0.1:8545'),
  pollingInterval: 1000,
})

export async function tryOut({ from, to, value }: Payment) {
  const gas = await reader.estimateGas({ account: from, to, value })
  const { maxFeePerGas } = await reader.estimateFeesPerGas()
  const balance = await reader.getBalance({ address: from })
  const fee = gas * maxFeePerGas
  if (balance < value + fee) throw new Error('Your wallet holds less than that.')
  return { fee, balance }
}

export async function receiptOf(hash: Hash, payment: Payment) {
  const { blockNumber } = await reader.waitForTransactionReceipt({ hash })
  const sent = await reader.getTransaction({ hash })
  const rows = await Promise.all(
    [payment.from, payment.to].map(async (address) => ({
      address,
      before: await reader.getBalance({ address, blockNumber: blockNumber - 1n }),
      after: await reader.getBalance({ address, blockNumber }),
    })),
  )
  const same = fingerprint(sent as Payment) === fingerprint(payment)
  return { block: blockNumber, rows, same }
}

export type Receipt = Awaited<ReturnType<typeof receiptOf>>

import type { Abi, Address, Hex } from 'viem'
import { reader } from './chain.ts'

export interface Entry {
  title: string
  maker: Address
  time: number
}

export interface Check {
  name: string
  print: Hex
  entry?: Entry
}

async function open() {
  const reply = await fetch('/registry')
  if (!reply.ok) throw new Error('The registry is not there yet')
  return (await reply.json()) as { address: Address; abi: Abi }
}

export async function find(print: Hex): Promise<Entry | undefined> {
  const contract = await open()
  const events: any[] = await reader.getContractEvents({
    ...contract, eventName: 'Registered', fromBlock: 0n,
  })
  const event = events.find(
    ({ args }) => args.model === print || args.data === print,
  )
  if (!event) return
  const [record, maker, time]: any = await reader.readContract({
    ...contract, functionName: 'entries', args: [event.args.model],
  })
  const kind = event.args.model === print ? 'The model' : 'The data behind'
  const title = `${kind} ${record.name}, ${record.version}`
  return { title, maker, time: Number(time) }
}

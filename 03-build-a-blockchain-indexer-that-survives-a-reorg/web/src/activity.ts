export interface Block {
  hash: string
  number: number
  live: number
  payments: number
}

export interface Payment {
  block: string
  position: number
  number: number
  time: number
  live: number
  sender: string
  receiver: string
}

export interface Wallet {
  wallet: string
  count: number
  peers: number
  score: number
  limit: number
  review: boolean
  version: string
}

export interface Activity {
  blocks: Block[]
  payments: Payment[]
  wallets: Wallet[]
}

export async function loadActivity(): Promise<Activity> {
  const response = await fetch('/activity')
  if (!response.ok) throw new Error(`Service: ${response.status}`)
  return response.json()
}

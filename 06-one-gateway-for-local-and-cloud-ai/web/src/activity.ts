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
  points: number
  reasons: Record<string, number>
  sentence: string | null
  where?: string
  seconds?: number
  stopped?: string
}

export interface Edge {
  sender: string
  receiver: string
  payments: number
}

export interface Seen {
  first: number
  last: number
  time: number
}

export interface Activity {
  blocks: Block[]
  payments: Payment[]
  wallets: Wallet[]
  edges: Edge[]
  seen: Seen
}

export async function loadActivity(cloud: boolean): Promise<Activity> {
  const response = await fetch(`/activity?cloud=${cloud}`)
  if (!response.ok) throw new Error(`Service: ${response.status}`)
  return response.json()
}

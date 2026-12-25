import {
  getAddress,
  isAddress,
  keccak256,
  parseEther,
  toHex,
  type Address,
} from 'viem'

export interface Payment {
  from: Address
  to: Address
  value: bigint
}

export interface Draft extends Payment {
  name: string
  why: string
  fee: bigint
  balance: bigint
}

export const contacts: Record<string, Address> = {
  sara: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
  adam: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
}

export interface Proposal {
  why: string
  to: string
  amount: string
}

const RULES = [
  'You read one sentence from the owner of a wallet ' +
    'and take a payment out of it.',
  'to is the name or the address of the recipient, ' +
    'copied exactly from the sentence.',
  'amount is the number of ETH, copied from the sentence.',
  'why says in one short sentence what the payment is for.',
].join(' ')

const text = { type: 'string' }
const shape = {
  type: 'object',
  properties: { why: text, to: text, amount: text },
  required: ['why', 'to', 'amount'],
}

export async function propose(sentence: string): Promise<Proposal> {
  const messages = [
    { role: 'system', content: RULES },
    { role: 'user', content: sentence },
  ]
  const response = await fetch('/decide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, shape }),
  })
  if (!response.ok) throw new Error(`Service: ${response.status}`)
  const reply = await response.json()
  return JSON.parse(reply.text)
}

const LIMIT = parseEther('1')

export function check(sentence: string, { to, amount }: Proposal) {
  const address = contacts[to.toLowerCase()] ?? to
  if (!isAddress(address)) {
    throw new Error(
      `I don't know "${to}". Write a contact's name or a full address.`,
    )
  }
  const words = sentence
    .toLowerCase()
    .split(' ')
    .map((word) => word.replace(/[.,!?]+$/, ''))
  if (!words.includes(to.toLowerCase())) {
    throw new Error(`The model wrote ${to}. That isn't in your sentence.`)
  }
  if (!words.includes(amount)) {
    throw new Error(
      `The model wrote "${amount}". Write the amount as a number, like 0.5.`,
    )
  }
  const value = parseEther(amount)
  if (value <= 0n || value > LIMIT) {
    throw new Error('One payment is more than 0 and at most 1 ETH.')
  }
  return { to: getAddress(address), value }
}

export function fingerprint({ from, to, value }: Payment) {
  return keccak256(toHex(`31337 ${from} ${to} ${value}`.toLowerCase()))
}

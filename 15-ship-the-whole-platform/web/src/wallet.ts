import 'viem/window'
import { createWalletClient, custom } from 'viem'
import { hardhat } from 'viem/chains'
import { fingerprint, type Payment } from './draft.ts'

function wallet() {
  if (!window.ethereum) throw new Error('There is no MetaMask in this browser.')
  return createWalletClient({
    chain: hardhat,
    transport: custom(window.ethereum),
  })
}

export async function addNetwork() {
  await wallet().addChain({ chain: hardhat })
}

export async function connect() {
  const [account] = await wallet().requestAddresses()
  return account
}

export async function send(payment: Payment, approval: string) {
  if (approval !== fingerprint(payment)) {
    throw new Error("This isn't the payment you approved.")
  }
  const { from, to, value } = payment
  return wallet().sendTransaction({ account: from, to, value })
}

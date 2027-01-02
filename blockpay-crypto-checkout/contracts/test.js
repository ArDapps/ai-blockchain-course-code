import assert from 'node:assert/strict'
import { JsonRpcProvider, Contract, id, parseEther } from 'ethers'
import config from '../backend/contract.json' with { type: 'json' }

const provider = new JsonRpcProvider('http://127.0.0.1:8545')
assert.equal((await provider.getNetwork()).chainId, 31337n)
const buyer = await provider.getSigner(1)
const other = await provider.getSigner(2)
const shop = new Contract(config.address, config.abi, buyer)
const key = id('demo-' + Date.now())
const value = parseEther('0.001')

assert.equal(await shop.paid(key), false)
await assert.rejects(
  shop.pay.staticCall(key, { value: 1n }), /Wrong price/)

const merchant = await shop.merchant()
const before = await provider.getBalance(merchant)
const tx = await shop.pay(key, { value })
const receipt = await tx.wait()
const after = await provider.getBalance(merchant, receipt.blockNumber)
assert.equal(receipt.status, 1)
assert.equal(after, before + value)
assert.equal(await shop.paid(key), true)

await assert.rejects(
  shop.connect(other).pay.staticCall(key, { value }), /Invalid or paid/)
console.log('PASS · price, receipt, transfer, duplicate')

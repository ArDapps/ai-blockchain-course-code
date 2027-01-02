import express from 'express'
import cors from 'cors'
import { neon } from '@neondatabase/serverless'
import { Interface, JsonRpcProvider } from 'ethers'
import config from './contract.json' with { type: 'json' }

const { address, abi, chain } = config
const rpc = new JsonRpcProvider(process.env.RPC_URL)
const sql = neon(process.env.DATABASE_URL)
const parser = new Interface(abi)
const same = (a, b) => a?.toLowerCase() === b.toLowerCase()

const app = express()
app.use(cors({ origin: process.env.WEB_ORIGIN || 'http://localhost:3000' }))
app.use(express.json({ limit: '2kb' }))

app.post('/api/activity', async (req, res) => {
  const hash = req.body?.hash
  if (typeof hash !== 'string' || !/^0x[0-9a-f]{64}$/i.test(hash))
    return res.status(400).send('Bad hash')
  const network = await rpc.getNetwork()
  if (Number(network.chainId) !== chain)
    return res.status(503).send('Wrong RPC')

  const receipt = await rpc.getTransactionReceipt(hash)
  if (!receipt) return res.status(202).send('Pending or unknown')
  if (receipt.status !== 1 || !same(receipt.to, address))
    return res.status(422).send('Wrong receipt')

  const topic = parser.getEvent('PaymentReceived').topicHash
  const log = receipt.logs.find(
    (l) => same(l.address, address) && l.topics[0] === topic)
  if (!log) return res.status(422).send('Missing event')
  const { id, actor, amount, step } = parser.parseLog(log).args

  await sql`INSERT INTO activity
    (chain, contract, hash, id, actor, wei, step, block_no)
    VALUES (${chain}, ${address}, ${receipt.hash}, ${id}, ${actor},
      ${amount.toString()}, ${Number(step)}, ${receipt.blockNumber})
    ON CONFLICT DO NOTHING`
  res.json({ verified: true, id })
})

app.get('/api/activity', async (req, res) => {
  const rows = await sql`SELECT * FROM activity
    WHERE chain = ${chain} AND contract = ${address}
    ORDER BY block_no DESC LIMIT 5`
  res.json(rows)
})

app.get('/api/stats', async (req, res) => {
  const [stats] = await sql`SELECT count(*) AS count,
    coalesce(sum(wei), 0)::text AS total FROM activity
    WHERE chain = ${chain} AND contract = ${address} AND step = 1`
  res.json(stats)
})

app.use((err, req, res, next) =>
  res.status(500).send('Check API configuration'))

export default app

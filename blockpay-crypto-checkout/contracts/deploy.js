import { readFileSync, writeFileSync } from 'node:fs'
import { JsonRpcProvider, Wallet, ContractFactory } from 'ethers'

const file = './artifacts/contracts/BlockPay.sol/BlockPay.json'
const { abi, bytecode } = JSON.parse(readFileSync(file, 'utf8'))

const remote = process.argv[2] === 'sepolia'
const url = remote ? process.env.RPC_URL : 'http://127.0.0.1:8545'
const provider = new JsonRpcProvider(url)
const chain = Number((await provider.getNetwork()).chainId)
if (chain !== (remote ? 11155111 : 31337)) throw Error('Check network')

const signer = remote
  ? new Wallet(process.env.TEST_KEY, provider)
  : await provider.getSigner(0)

const factory = new ContractFactory(abi, bytecode, signer)
const contract = await factory.deploy()
await contract.waitForDeployment()
const address = await contract.getAddress()
console.log({ chain, address })

const config = JSON.stringify({ abi, address, chain }, null, 2)
writeFileSync('../frontend/contract.json', config)
writeFileSync('../backend/contract.json', config)

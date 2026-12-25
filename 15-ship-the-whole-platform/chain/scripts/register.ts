import { readFile } from 'node:fs/promises';
import { createPublicClient, createWalletClient, http } from 'viem';
import { hardhat } from 'viem/chains';

const { address, abi } = JSON.parse(await readFile('../shared/registry.json', 'utf8'));
const file = process.argv[2] ?? 'record.json';
const record = JSON.parse(await readFile(`../shared/${file}`, 'utf8'));
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const signer = createWalletClient({ chain: hardhat, transport });
const accounts = await signer.getAddresses();
const maker = accounts[18];

const raw = await reader.readContract({
  address, abi, functionName: 'hashOf', args: [record],
}) as `0x${string}`;
const signature = await signer.signMessage({ account: maker, message: { raw } });
console.log(`${maker} signed ${raw}`);

const hash = await signer.writeContract({
  address, abi, functionName: 'register',
  args: [record, maker, signature], account: accounts[0],
});
const { blockNumber } = await reader.waitForTransactionReceipt({ hash });
console.log(`Registered in block ${blockNumber}`);

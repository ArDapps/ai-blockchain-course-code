import { readFile } from 'node:fs/promises';
import { createPublicClient, http } from 'viem';
import { hardhat } from 'viem/chains';

const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
try {
  const { address } = JSON.parse(await readFile('../shared/registry.json', 'utf8'));
  if (!(await reader.getCode({ address }))) throw new Error('Not on this chain');
  console.log('The contracts are already there');
} catch {
  console.log('A new chain: deploying the contracts');
  process.exit(1);
}

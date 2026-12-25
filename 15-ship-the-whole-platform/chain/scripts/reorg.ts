import { readFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';
import { createTestClient, http, publicActions, walletActions } from 'viem';
import { hardhat } from 'viem/chains';

const file = await readFile('../shared/contract.json', 'utf8');
const { address, abi } = JSON.parse(file);
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const chain = createTestClient({ chain: hardhat, mode: 'hardhat', transport })
  .extend(publicActions)
  .extend(walletActions);
const people = await chain.getAddresses();

async function pay(from: number, to: number) {
  const hash = await chain.writeContract({
    address, abi, functionName: 'record', args: [people[to]],
    account: people[from],
  });
  const { blockNumber } = await chain.waitForTransactionReceipt({ hash });
  console.log(`block ${blockNumber}: wallet ${from} pays ${to}`);
}

const id = await chain.snapshot();
await pay(0, 10);
await pay(0, 11);
await pay(0, 12);

await setTimeout(5000);
await chain.revert({ id });
console.log('The chain takes these blocks back.');

await pay(0, 2);
await pay(1, 3);
await pay(0, 2);
await pay(1, 4);

for (const wallet of people.slice(0, 2)) {
  const read = (functionName: string) =>
    chain.readContract({ address, abi, functionName, args: [wallet] });
  const name = wallet.slice(0, 6);
  console.log(`${name}: ${await read('transfers')} transfers, ${await read('peers')} people`);
}

import { readFile } from 'node:fs/promises';
import { createPublicClient, http, recoverMessageAddress } from 'viem';
import { hardhat } from 'viem/chains';

const { address, abi } = JSON.parse(await readFile('../shared/oracle.json', 'utf8'));
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const worker = await reader.readContract({ address, abi, functionName: 'worker' });
console.log(`The worker is ${worker}`);

async function signer(id: bigint, text: string, signature: `0x${string}`) {
  const hash = await reader.readContract({
    address, abi, functionName: 'hashOf', args: [id, text],
  }) as `0x${string}`;
  return recoverMessageAddress({ message: { raw: hash }, signature });
}

const answered: any[] = await reader.getContractEvents({
  address, abi, eventName: 'Answered', fromBlock: 0n,
});
for (const { args } of answered) {
  const { id, text, signature } = args;
  const who = await signer(id, text, signature);
  console.log(`${id}: signed by ${who}, the worker: ${who === worker}`);
  const changed = text.replace('8 payments', '80 payments');
  const liar = await signer(id, changed, signature);
  console.log(`${id} changed: signed by ${liar}, the worker: ${liar === worker}`);
}

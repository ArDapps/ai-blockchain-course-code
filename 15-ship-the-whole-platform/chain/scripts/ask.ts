import { readFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';
import { createPublicClient, createWalletClient, http, parseEventLogs } from 'viem';
import { hardhat } from 'viem/chains';

const { address, abi } = JSON.parse(await readFile('../shared/oracle.json', 'utf8'));
const { wallets } = JSON.parse(await readFile('../shared/contract.json', 'utf8'));
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const signer = createWalletClient({ chain: hardhat, transport });
const [first] = await signer.getAddresses();

const wallet = wallets[Number(process.argv[2] ?? 0)];
const hash = await signer.writeContract({
  address, abi, functionName: 'ask', args: [wallet], account: first,
});
const { logs } = await reader.waitForTransactionReceipt({ hash });
const [event]: any[] = parseEventLogs({ abi, eventName: 'Asked', logs });
const id = event.args.id;
console.log(`Question ${id}: does ${wallet} need a review?`);

let text = '';
while (!text) {
  await setTimeout(1000);
  text = await reader.readContract({
    address, abi, functionName: 'answers', args: [id],
  }) as string;
}
console.log(`Answer: ${text}`);

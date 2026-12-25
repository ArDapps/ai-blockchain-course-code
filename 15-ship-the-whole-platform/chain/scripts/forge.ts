import { readFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';
import { createPublicClient, createWalletClient, http, parseEventLogs } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { hardhat } from 'viem/chains';

const { address, abi } = JSON.parse(await readFile('../shared/oracle.json', 'utf8'));
const { wallets } = JSON.parse(await readFile('../shared/contract.json', 'utf8'));
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const signer = createWalletClient({ chain: hardhat, transport });
const [, second] = await signer.getAddresses();

const asked = await signer.writeContract({
  address, abi, functionName: 'ask', args: [wallets[1]], account: second,
});
const { logs } = await reader.waitForTransactionReceipt({ hash: asked });
const [event]: any[] = parseEventLogs({ abi, eventName: 'Asked', logs });
const id = event.args.id;
console.log(`Question ${id} is waiting for its answer`);

const stranger = privateKeyToAccount(generatePrivateKey());
const text = 'This wallet does not need a review.';
const hash = await reader.readContract({
  address, abi, functionName: 'hashOf', args: [id, text],
}) as `0x${string}`;
const forged = await stranger.signMessage({ message: { raw: hash } });

async function tryAnswer(text: string, signature: string) {
  try {
    await signer.writeContract({
      address, abi, functionName: 'answer', args: [id, text, signature],
      account: second,
    });
    console.log('accepted');
  } catch (error: any) {
    console.log(`refused: ${error.cause.reason}`);
  }
}

await tryAnswer(text, forged);
const [old]: any[] = await reader.getContractEvents({
  address, abi, eventName: 'Answered', fromBlock: 0n,
});
await tryAnswer(old.args.text, old.args.signature);

let real = '';
while (!real) {
  await setTimeout(1000);
  real = await reader.readContract({
    address, abi, functionName: 'answers', args: [id],
  }) as string;
}
console.log(`The worker's answer: ${real}`);

import { readFile, writeFile } from 'node:fs/promises';
import { createPublicClient, createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { hardhat } from 'viem/chains';

const oracle = JSON.parse(await readFile('../shared/oracle.json', 'utf8'));
const activity = JSON.parse(await readFile('../shared/contract.json', 'utf8'));
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const worker = privateKeyToAccount(process.env.WORKER_KEY as `0x${string}`);
const writer = createWalletClient({ chain: hardhat, transport, account: worker });
console.log(`Worker ${worker.address} is listening`);

async function facts(wallet: string) {
  const read = (functionName: string) =>
    reader.readContract({
      address: activity.address, abi: activity.abi, functionName, args: [wallet],
    });
  const count = Number(await read('transfers'));
  const peers = Number(await read('peers'));
  return { chain: 31337, count, peers };
}

async function verdict(wallet: string): Promise<string | null> {
  const reply = await fetch(`${process.env.SERVICE ?? 'http://127.0.0.1:8025'}/verdict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(await facts(wallet)),
  });
  const { sentence } = await reply.json();
  return sentence;
}

async function answer(id: bigint, text: string) {
  const hash = await reader.readContract({
    address: oracle.address, abi: oracle.abi,
    functionName: 'hashOf', args: [id, text],
  }) as `0x${string}`;
  const signature = await worker.signMessage({ message: { raw: hash } });
  const sent = await writer.writeContract({
    address: oracle.address, abi: oracle.abi,
    functionName: 'answer', args: [id, text, signature],
  });
  await reader.waitForTransactionReceipt({ hash: sent });
}

reader.watchContractEvent({
  address: oracle.address,
  abi: oracle.abi,
  eventName: 'Asked',
  onLogs: async (logs: any[]) => {
    for (const { args } of logs) {
      const sentence = await verdict(args.wallet);
      if (!sentence) {
        console.log(`${args.id}: no checked answer, nothing signed`);
        continue;
      }
      await answer(args.id, sentence);
      console.log(`${args.id}: answered and signed`);
    }
  },
});

setInterval(() => {
  writeFile('../shared/worker.alive', String(Date.now()));
}, 1000);

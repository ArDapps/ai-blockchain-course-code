import { readFile } from 'node:fs/promises';
import { BlockNotFoundError, createPublicClient, http, parseEventLogs } from 'viem';
import { hardhat } from 'viem/chains';

const file = await readFile('../shared/contract.json', 'utf8');
const { address, abi } = JSON.parse(file);
const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const chain = createPublicClient({ chain: hardhat, transport });

export async function blockAt(number: number) {
  try {
    const block = await chain.getBlock({ blockNumber: BigInt(number) });
    const time = Number(block.timestamp);
    return { number, hash: block.hash, parent: block.parentHash, time };
  } catch (error) {
    if (error instanceof BlockNotFoundError) return null;
    throw error;
  }
}

export async function paymentsIn(blockHash: `0x${string}`) {
  const logs = await chain.getLogs({ address, blockHash });
  const events = parseEventLogs({ abi, eventName: 'Recorded', logs });
  return events.map((event: any) => ({
    position: event.logIndex,
    sender: event.args.wallet,
    receiver: event.args.peer,
  }));
}

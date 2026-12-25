import { readFile } from 'node:fs/promises';
import { createPublicClient, getAddress, http, isAddress } from 'viem';
import { hardhat } from 'viem/chains';

const shared = `${import.meta.dirname}/../shared`;
const log = JSON.parse(await readFile(`${shared}/contract.json`, 'utf8'));
const oracle = JSON.parse(await readFile(`${shared}/oracle.json`, 'utf8'));
const transport = http('http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });

function read(contract: any, functionName: string, args: any[]): Promise<any> {
  const { address, abi } = contract;
  return reader.readContract({ address, abi, functionName, args });
}

async function activity(wallet: string) {
  const payments = Number(await read(log, 'transfers', [wallet]));
  const people = Number(await read(log, 'peers', [wallet]));
  return { wallet, payments, people };
}

async function wallets() {
  const events: any[] = await reader.getContractEvents({
    address: log.address, abi: log.abi, eventName: 'Recorded', fromBlock: 0n,
  });
  const found = [...new Set(events.map(({ args }) => args.wallet))];
  const all = await Promise.all(found.map(activity));
  return all.sort((a, b) => b.people - a.people);
}

async function opinion(wallet: string) {
  for (let id = await read(oracle, 'asked', []); id > 0n; id--) {
    if (await read(oracle, 'wallets', [id]) !== wallet) continue;
    const answer = await read(oracle, 'answers', [id]);
    if (answer) return { wallet, answer };
  }
  return { wallet, answer: 'none yet' };
}

interface Tool {
  about: string
  input: 'the wallet' | 'empty'
  run: (wallet: string) => Promise<any>
}

export const tools: Record<string, Tool> = {
  wallets: {
    about: 'every wallet that paid someone, with its payments and its people, ' +
      'the most people first',
    input: 'empty',
    run: wallets,
  },
  activity: {
    about: 'how many payments one wallet made, and to how many different people',
    input: 'the wallet',
    run: activity,
  },
  oracle: {
    about: "the oracle's newest answer: does one wallet need a review?",
    input: 'the wallet',
    run: opinion,
  },
};

export const names = Object.keys(tools);
export const list = names
  .map((name) => `- ${name}: ${tools[name].about}. Input: ${tools[name].input}.`)
  .join('\n');

export async function use(name: string, input: string) {
  if (!Object.hasOwn(tools, name)) {
    const known = [...names, 'answer'].join(', ');
    return { error: `There is no tool called ${name}. The tools are: ${known}.` };
  }
  const tool = tools[name];
  if (tool.input === 'empty') return tool.run('');
  if (!isAddress(input)) {
    const fix = 'Use wallets, and copy the full address from its result.';
    return { error: `${input} is not a full wallet address. ${fix}` };
  }
  return tool.run(getAddress(input));
}

import { readFile, writeFile } from 'node:fs/promises';
import { createPublicClient, createWalletClient, http, type Address } from 'viem';
import { hardhat } from 'viem/chains';

const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const chainId = await reader.getChainId();
if (chainId !== 31337) throw new Error(`Wrong chain: ${chainId}`);

const signer = createWalletClient({ chain: hardhat, transport });
const [first, second, ...others] = await signer.getAddresses();

const artifact = 'artifacts/contracts/ActivityLog.sol/ActivityLog.json';
const { abi, bytecode } = JSON.parse(await readFile(artifact, 'utf8'));

const deployed = await signer.deployContract({
  abi, bytecode, account: first,
});
const { contractAddress } = await reader.waitForTransactionReceipt({
  hash: deployed,
});
const address = contractAddress!;

async function send(account: Address, peer: Address) {
  const hash = await signer.writeContract({
    address, abi, functionName: 'record', args: [peer], account,
  });
  await reader.waitForTransactionReceipt({ hash });
}

for (let i = 0; i < 8; i++) {
  await send(first, others[i % 2]);
  await send(second, others[i]);
}

const read = (functionName: string, wallet: Address) =>
  reader.readContract({ address, abi, functionName, args: [wallet] });

for (const wallet of [first, second]) {
  const transfers = await read('transfers', wallet);
  const peers = await read('peers', wallet);
  console.log(`${wallet.slice(0, 6)}: ${transfers} transfers, ${peers} people`);
}

const wallets = [first, second];
const saved = JSON.stringify({ address, wallets, abi }, null, 2);
await writeFile('../shared/contract.json', saved);

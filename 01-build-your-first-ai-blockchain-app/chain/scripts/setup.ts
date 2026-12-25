import { readFile, writeFile } from 'node:fs/promises';
import {
  createPublicClient, createTestClient, createWalletClient, http,
} from 'viem';
import { hardhat } from 'viem/chains';

const transport = http('http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const chainId = await reader.getChainId();
if (chainId !== 31337) throw new Error(`Wrong chain: ${chainId}`);

const signer = createWalletClient({ chain: hardhat, transport });
const [wallet] = await signer.getAddresses();

const artifact = 'artifacts/contracts/ActivityLog.sol/ActivityLog.json';
const { abi, bytecode } = JSON.parse(await readFile(artifact, 'utf8'));

const deployed = await signer.deployContract({
  abi, bytecode, account: wallet,
});
const { contractAddress } = await reader.waitForTransactionReceipt({
  hash: deployed,
});
console.log(`Contract ${contractAddress} on chain ${chainId}`);
await writeFile(
  'contract.json',
  JSON.stringify({ address: contractAddress, wallet, abi }, null, 2),
);

const local = createTestClient({ chain: hardhat, mode: 'hardhat', transport });

async function recordAt(block: bigint, count: bigint) {
  const now = await reader.getBlockNumber({ cacheTime: 0 });
  await local.mine({ blocks: Number(block - now - 1n) });
  const hash = await signer.writeContract({
    address: contractAddress!, abi,
    functionName: 'record', args: [count], account: wallet,
  });
  await reader.waitForTransactionReceipt({ hash });
}

await recordAt(41n, 2n);
await recordAt(42n, 6n);

for (const blockNumber of [40n, 41n, 42n]) {
  const total = await reader.readContract({
    address: contractAddress!, abi,
    functionName: 'transfers', args: [wallet], blockNumber,
  });
  console.log(`Block ${blockNumber}: ${total} transfers`);
}

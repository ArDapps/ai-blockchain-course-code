import { readFile, writeFile } from 'node:fs/promises';
import { createPublicClient, createWalletClient, http } from 'viem';
import { hardhat } from 'viem/chains';

const transport = http(process.env.CHAIN ?? 'http://127.0.0.1:8545');
const reader = createPublicClient({ chain: hardhat, transport });
const signer = createWalletClient({ chain: hardhat, transport });
const accounts = await signer.getAddresses();
const worker = accounts[19];

const artifact = 'artifacts/contracts/Oracle.sol/Oracle.json';
const { abi, bytecode } = JSON.parse(await readFile(artifact, 'utf8'));
const hash = await signer.deployContract({
  abi, bytecode, args: [worker], account: accounts[0],
});
const { contractAddress } = await reader.waitForTransactionReceipt({ hash });
console.log(`Oracle ${contractAddress}, worker ${worker}`);

const saved = JSON.stringify({ address: contractAddress, abi }, null, 2);
await writeFile('../shared/oracle.json', saved);

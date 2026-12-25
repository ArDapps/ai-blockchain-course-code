# Episode 13: Prove Which AI Model Made This

The finished code of episode 13 of the AI + Blockchain course by Bahaa Taha.

Episode 12's project, now with a passport for the model. `service/record.py` takes the SHA-256 fingerprint of the model file and of the data it learned from. `chain/contracts/Registry.sol` checks the maker's signature and keeps each fingerprint once, with its maker and its date (`Registry.t.sol` tests it). `chain/scripts/registry.ts` deploys it, and `register.ts` signs the record with test account 18 and brings it to the chain with account 0. The page at `/passport` checks a file inside your browser, without uploading it, or an answer from the service.

A green card proves which file you're holding, and who signed it. It doesn't prove that the model is good, or that an answer really came from it.

The chain is local (31337) with its public test accounts.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

### 1. The network

It keeps running. It prints twenty test accounts with their private keys: these keys are public, printed for everyone who runs Hardhat. Never send real money to them.

```bash
cd chain
npm install
npx hardhat compile
npx hardhat node
```

### 2. The data and the model

In a new terminal. The same as in episode 2. With the same versions of the libraries, the model file is the same, down to the last byte.

```bash
cd service
uv run data.py
uv run train.py
```

### 3. The record

It prints a name, a version and two fingerprints, and saves them in `record.json`.

```bash
cd service
uv run record.py
```

### 4. The registry

The first script deploys the contract and writes `registry.json`, which the page needs. In the second one, the maker signs the record, and it goes into block 2. Run it again, and the contract says `already registered`.

```bash
cd chain
node scripts/registry.ts
node scripts/register.ts
```

### 5. The service

It keeps running. It needs no Ollama for this page.

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 6. The page

In a new terminal. Then open http://127.0.0.1:5173/passport and choose `service/model-1.joblib`.

```bash
cd web
npm install
npm run dev
```

To change one byte yourself: in `service`, run `mkdir changed && uv run change.py`, and choose `service/changed/model-1.joblib` on the page.

Started the network again? The new chain is empty: run step 4 again.

The tests of the contract: in `chain`, `npx hardhat test solidity contracts/Registry.t.sol`.

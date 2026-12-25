# Episode 9: Let a Smart Contract Ask an AI

The finished code of episode 9 of the AI + Blockchain course by Bahaa Taha.

The wallet risk scanner and assistant from episode 8, now with an oracle: a smart contract that asks a question and accepts only a signed answer. `chain/contracts/Oracle.sol` emits `Asked` for each question, and its `answer` function recovers the signer with `ecrecover` before it stores a word; the worker's address is chosen once, at deployment. `chain/contracts/Oracle.t.sol` tests it with a real signature, a stranger's and a changed text. `worker/worker.ts` runs outside the chain with a key of its own: it hears each question, reads the wallet's facts from `ActivityLog`, asks our service's new `/verdict` route (local model only, numbers checked), signs the sentence and sends it back. `chain/scripts/ask.ts` asks and waits for the answer, `verify.ts` checks who signed every answer with no key at all, and `forge.ts` tries two forgeries that the contract refuses.

Everything runs on your own computer: the local chain (31337) and its public test accounts, and the local model.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

### 0. Ollama and the model

Install Ollama from https://ollama.com/download (on a Mac or Linux: `curl -fsSL https://ollama.com/install.sh | sh`). Then download gemma3:4b, about 3.3 GB: it writes the worker's answers.

```bash
ollama pull gemma3:4b
ollama run gemma3:4b "Explain in one sentence what a blockchain is."
```

### 1. The network

It keeps running. It prints twenty test accounts with their private keys: these keys are public, printed for everyone who runs Hardhat. Never send real money to them.

```bash
cd chain
npm install
npx hardhat compile
npx hardhat node
```

### 2. The contracts

In a new terminal. `setup.ts` puts ActivityLog on your network and makes the first sixteen payments; `oracle.ts` deploys the oracle with account 19 as its worker and saves `chain/oracle.json`.

```bash
cd chain
node scripts/setup.ts
node scripts/oracle.ts
```

### 3. The oracle's tests

Five passing: a question, the hash, a real signature accepted, a stranger's refused, a changed text refused.

```bash
cd chain
npx hardhat test solidity contracts/Oracle.t.sol
```

### 4. The data and the model

The same as in episode 2: the scanner the service uses.

```bash
cd service
uv run data.py
uv run train.py
```

### 5. The service

Ollama must be running (the app, or `ollama serve`). It keeps running. Try the new route: `curl localhost:8025/verdict -H "Content-Type: application/json" -d '{"chain": 31337, "count": 8, "peers": 2}'`

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 6. The worker's key

The worker signs with a key of its own: Hardhat's public test account 19, the last one the node prints. `worker/.gitignore` keeps `.env` out of git. On a real chain this would be a secret key made only for this job.

```bash
cd worker
npm install
printf 'WORKER_KEY=0xdf57089febbacf7ba0bc227dafbffa9fc08a93fdc68e1e42411a14efcf23656e\n' > .env
```

### 7. The worker

In a new terminal. It prints its address, 0x8626…, and keeps running: every question gets a signed answer a few seconds later. Stop it any time with Control + C.

```bash
cd worker
node --env-file=.env worker.ts
```

### 8. Ask, verify, forge

`ask.ts` asks about the first wallet (`node scripts/ask.ts 1` for the second) and waits for the answer. `verify.ts` shows who signed every answer, and that a changed answer is signed by nobody we know. `forge.ts` asks a new question and sends two forged answers first: both are refused, and the worker's real answer gets in.

```bash
cd chain
node scripts/ask.ts
node scripts/verify.ts
node scripts/forge.ts
```

### 9. The indexer

Optional, for the page from the earlier episodes. It reads every block into `activity.db`, and keeps running.

```bash
cd indexer
npm install
node --no-warnings index.ts
```

### 10. The page

Optional: this episode doesn't change it. Then open http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

In the worker's terminal, each question shows `N: answered and signed`. The answers are on the chain: `node scripts/verify.ts` reads them back with no key, from the `Answered` events.

Want to start again? Stop the worker and the network, start the network again (step 1), then steps 2, 7 and 8. A new network forgets every question; the oracle and ActivityLog get the same addresses again, because they depend only on how many transactions account 0 has sent.

Nothing here leaves your computer: the model runs in Ollama on your own machine, and the contracts run on a small chain inside Hardhat.

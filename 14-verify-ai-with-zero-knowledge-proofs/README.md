# Episode 14: Verify AI With Zero-Knowledge Proofs

The finished code of episode 14 of the AI + Blockchain course by Bahaa Taha.

Episode 13's project, now with a proof for every answer. `service/whole.py` turns the model of episode 2 into whole numbers and shows that all 800 verdicts stay the same. `proof/` is that model as a Cairo program. The service proves its answer at `/prove`, and `service/checker.py`, a small program of its own, checks the proof: is it valid, was it the loader we know, which program ran, with which question? The page at `/passport` then asks the registry who signed that program.

A green card says that the registered program got this question and gave this answer. It doesn't say that the model is good, or that the wallet really made these payments. Nothing is hidden: the question is in the proof, on purpose.

The proofs are made with Scarb 2.22.0 and the Stwo prover. Scarb's own page warns that the soundness of the proof isn't guaranteed yet: learn with it, and don't protect real money with it.

The chain is local (31337) with its public test accounts.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you
- [Scarb](https://docs.swmansion.com/scarb/download) 2.22.0, for Cairo and the proofs. On Windows, use WSL: the prover doesn't run on Windows itself
- A computer with 16 GB of memory or more: making a proof takes about 14 GB at its highest point (a Mac compresses a part of it)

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

### 3. The records

It prints a name, a version and two fingerprints, and saves them in `record.json`. The same record for the Cairo program goes into `program.json`.

```bash
cd service
uv run record.py
```

### 4. The registry

The first script deploys the contract and writes `registry.json`, which the page needs. Then the maker signs both records: the model file goes into block 2, the program into block 3.

```bash
cd chain
node scripts/registry.ts
node scripts/register.ts
node scripts/register.ts program.json
```

### 5. The model in Cairo

The first command compares the whole numbers with the model: `True 800`. The other two make a proof (about half a minute) and check it (a moment).

```bash
cd service
uv run whole.py
cd ../proof
scarb prove --execute --arguments 8,8
scarb verify --execution-id 1
```

### 6. The service

It keeps running. It needs no Ollama for this page.

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 7. The checker

In a terminal of its own, because it's our side: it doesn't trust the service.

```bash
cd service
uv run uvicorn checker:app --port 8026
```

### 8. The page

In a new terminal. Then open http://127.0.0.1:5173/passport and press **Ask for a proof**.

```bash
cd web
npm install
npm run dev
```

The three cheats of the lesson: change a digit in a proof file and run `uv run checker.py <file>` in `service`; put a minus sign in front of `PAYMENT` in `proof/src/lib.cairo`; or let `/prove` in `service/main.py` always ask `1,1`. Restart the service after a change.

Changed the Cairo program on purpose? Then its fingerprint is another one: put the new one into `PROGRAM` in `service/record.py`, and register it with a new version.

Started the network again? The new chain is empty: run step 4 again.

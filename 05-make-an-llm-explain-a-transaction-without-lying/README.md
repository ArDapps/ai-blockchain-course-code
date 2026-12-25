# Episode 5: Make an LLM Explain a Transaction Without Lying

The finished code of episode 5 of the AI + Blockchain course by Bahaa Taha.

The wallet risk scanner from episode 4, now with a sentence on every card. A language model running on your own computer with Ollama (gemma3:4b) writes the sentence from the wallet's facts, and our code checks it before the page shows it: every number in the sentence must be in the facts, and the model's verdict must match the service's. `service/check.py` is a small evaluation set that counts how often the explainer is right.

The model's training data is still the synthetic data from episode 2.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

### 0. Ollama and the model

Install Ollama from https://ollama.com/download (on a Mac or Linux: `curl -fsSL https://ollama.com/install.sh | sh`). Then download the model, about 3.3 GB, and try it once.

```bash
ollama pull gemma3:4b
ollama run gemma3:4b "Explain in one sentence what a blockchain is."
```

### 1. The network

It keeps running.

```bash
cd chain
npm install
npx hardhat compile
npx hardhat node
```

### 2. The contract

In a new terminal. It puts the contract on your network and makes the first sixteen payments.

```bash
cd chain
node scripts/setup.ts
```

### 3. The indexer

It reads every block into `activity.db`, and keeps running. Stop it any time with Control + C: it continues where it stopped.

```bash
cd indexer
npm install
node --no-warnings index.ts
```

### 4. The data and the model

The same as in episode 2.

```bash
cd service
uv run data.py
uv run train.py
```

### 5. The service

Ollama must be running (the app, or `ollama serve`). The first time the page asks, the service waits a few seconds for the model; after that it remembers. Its API is at http://127.0.0.1:8025/docs

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 6. The page

Then open http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

### 7. The evaluation

Three cases, each with the answer we expect. It prints `3 of 3 right` when the explainer is right every time.

```bash
cd service
uv run check.py
```

Compare our database with the contract at any time: `cd indexer && node --no-warnings report.ts`

Want to start again? Stop the network and the indexer, delete `indexer/activity.db`, and start from step 1. The database belongs to one network: a new network needs a new file.

Nothing here leaves your computer: the model runs in Ollama on your own machine.

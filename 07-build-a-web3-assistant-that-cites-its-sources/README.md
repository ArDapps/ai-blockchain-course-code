# Episode 7: Build a Web3 Assistant That Cites Its Sources

The finished code of episode 7 of the AI + Blockchain course by Bahaa Taha.

The wallet risk scanner from episode 6, now with an assistant that answers questions about our contract. `chain/ActivityLog.md` is the contract's documentation. `service/docs.py` cuts it into sections, turns each into a vector with the all-minilm embeddings model in Ollama, keeps them in `service/index.json`, and finds the sections closest in meaning to a question. `service/assistant.py` asks the local model to answer only from those sections and to name the ones it used; a wallet address in the question adds its live balance, read from the chain with JSON-RPC. Our code refuses an answer that cites a section it was never given, cites nothing, or writes a number no source has. The page's panel shows each answer with its sources.

The model's training data is still the synthetic data from episode 2.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

### 0. Ollama and the models

Install Ollama from https://ollama.com/download (on a Mac or Linux: `curl -fsSL https://ollama.com/install.sh | sh`). Then download the two models: gemma3:4b, about 3.3 GB, writes the answers; all-minilm, under 50 MB, turns texts into vectors.

```bash
ollama pull gemma3:4b
ollama pull all-minilm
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

### 5. The documentation's index

Ollama must be running (the app, or `ollama serve`). It embeds the six sections of `chain/ActivityLog.md` once, into `service/index.json`. Run it again whenever the documentation changes.

```bash
cd service
uv run docs.py
```

### 6. The pretend cloud

Optional: in a new terminal, a second Ollama server on port 11435 plays the cloud provider from episode 6. The assistant never uses the cloud. It keeps running.

```bash
OLLAMA_HOST=127.0.0.1:11435 ollama start
```

### 7. The settings

The three settings the gateway reads for the cloud. `.env` stays on your computer: `service/.gitignore` keeps it out of git.

```bash
cd service
printf 'CLOUD_URL=http://127.0.0.1:11435\nCLOUD_KEY=test-key\nCLOUD_MODEL=gemma3:4b\n' > .env
```

### 8. The service

It reads the settings from `.env`. Ollama must be running (the app, or `ollama serve`). Check both roads at http://127.0.0.1:8025/health

```bash
cd service
uv run --env-file .env uvicorn main:app --port 8025
```

### 9. The page

Then open http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

### 10. The evaluation

Three cases, each with the answer we expect. It prints `3 of 3 right` when the explainer is right every time.

```bash
cd service
uv run check.py
```

Ask the panel on the page: "Can anyone call record?" answers with the `record` section under it. Paste the second test account's address into a question, "How much ETH does 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 hold?", and the answer comes with its balance, live from the chain. "What is the capital of France?" gets no answer: nothing in the documentation is close.

Change the documentation? Run `uv run docs.py` in `service` again; the next question uses the new index.

Want to start again? Stop the network and the indexer, delete `indexer/activity.db`, and start from step 1. The database belongs to one network: a new network needs a new file.

Nothing here leaves your computer: both models run in Ollama on your own machine.

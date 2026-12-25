# Episode 6: One Gateway for Local and Cloud AI

The finished code of episode 6 of the AI + Blockchain course by Bahaa Taha.

The wallet risk scanner from episode 5, now with one gateway for every model. `service/gateway.py` asks the local model in Ollama first. If it is down, the question goes to a cloud model only when the page says the person allowed it; otherwise every card shows why its sentence is missing, and the numbers stay on the page. The cloud is spoken to in the OpenAI-style format, with its key read from `service/.env` on the server. In this project a second Ollama server on port 11435 plays the cloud provider, so nothing costs money and nothing leaves your computer. For a real provider, change the three settings in `.env`.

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

### 5. The pretend cloud

In a new terminal. A second Ollama server, on port 11435, plays the cloud provider. `start` is another name for `serve`. It keeps running.

```bash
OLLAMA_HOST=127.0.0.1:11435 ollama start
```

### 6. The settings

The three settings the gateway reads for the cloud. `.env` stays on your computer: `service/.gitignore` keeps it out of git.

```bash
cd service
printf 'CLOUD_URL=http://127.0.0.1:11435\nCLOUD_KEY=test-key\nCLOUD_MODEL=gemma3:4b\n' > .env
```

### 7. The service

It reads the settings from `.env`. Ollama must be running (the app, or `ollama serve`). Check both roads at http://127.0.0.1:8025/health

```bash
cd service
uv run --env-file .env uvicorn main:app --port 8025
```

### 8. The page

Then open http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

### 9. The evaluation

Three cases, each with the answer we expect. It prints `3 of 3 right` when the explainer is right every time.

```bash
cd service
uv run check.py
```

Try the outage: stop Ollama (Control + C in its terminal, or quit the app), then restart the service so it forgets what it remembered. Every card says the local model is offline. Tick the box on the page, and the pretend cloud explains the numbers; untick it, and nothing leaves again.

Want to start again? Stop the network and the indexer, delete `indexer/activity.db`, and start from step 1. The database belongs to one network: a new network needs a new file.

Nothing here leaves your computer: both models run in Ollama on your own machine.

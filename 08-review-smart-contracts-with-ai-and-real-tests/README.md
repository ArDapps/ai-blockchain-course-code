# Episode 8: Review Smart Contracts With AI and Real Tests

The finished code of episode 8 of the AI + Blockchain course by Bahaa Taha.

The wallet risk scanner and assistant from episode 7, now with a review of our contract that is checked by real tests. `service/review.py` asks the local model, through our gateway, to review `chain/contracts/ActivityLog.sol` and return five claims in a fixed shape (an id in snake_case, what it says, which check, how to test it), kept in `service/review.json`. `chain/contracts/ActivityLog.t.sol` has one Solidity test per claim, named after its id: unit tests and fuzz tests with random inputs, written with forge-std and run by Hardhat. Slither, a static analyser, scans the whole contract. `service/report.py` runs each claim's test and Slither, and writes `service/report.md`: which claims the tests confirmed and which they refuted.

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

It keeps running. `npm install` also brings forge-std, the library our Solidity tests use.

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

### 11. Slither and solc-select

Slither scans Solidity code for known kinds of bugs; solc-select gives it the Solidity compiler, in the version our contract asks for. Both come from the crytic project and install as command-line tools with uv. The compiler download can take a few minutes on a slow network.

```bash
uv tool install slither-analyzer
uv tool install solc-select
solc-select use 0.8.28 --always-install
slither --version
```

### 12. The review

Ollama must be running (the app, or `ollama serve`). The model reviews the contract and the five claims are kept in `service/review.json`.

```bash
cd service
uv run review.py
```

### 13. The report

Inside `uv run`, solc-select keeps its own list of compilers, so the version is chosen once more for this project. Then the report runs each claim's test and Slither, and writes `service/report.md`.

```bash
cd service
uv run solc-select use 0.8.28 --always-install
uv run report.py
```

Open `service/report.md` (in VS Code: right click, Open Preview): two claims confirmed, three refuted, and Slither with no findings. To see the tests themselves, run `npx hardhat test solidity` in `chain`: two pass and three fail, because three of the model's claims are false. Each failure says why.

The assistant from episode 7 still answers on the page: ask "Can anyone call record?".

Want to start again? Stop the network and the indexer, delete `indexer/activity.db`, and start from step 1. The database belongs to one network: a new network needs a new file.

Nothing here leaves your computer: the models run in Ollama on your own machine, and the tests run on a small chain inside Hardhat.

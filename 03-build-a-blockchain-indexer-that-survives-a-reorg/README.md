# Episode 3: Build a Blockchain Indexer That Survives a Reorg

The finished code of episode 3 of the AI + Blockchain course on Tech Finds Daily.

The app from episode 2, with an indexer and its own database. It reads every block, saves who paid whom and when, and repairs itself when the chain takes blocks back. The model gets its numbers from that database, for the last hour only.

The model's training data is still the synthetic data from episode 2.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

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

Its API is at http://127.0.0.1:8025/docs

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

### 7. The reorg

With the page open, take three blocks back and watch what happens. Run it as often as you like. Every run leaves both wallets with two more payments, so after about the third one the model asks for a review because of the number alone. A clean start brings the first picture back.

```bash
cd chain
node scripts/reorg.ts
```

Compare our database with the contract at any time: `cd indexer && node --no-warnings report.ts`

Want to start again? Stop the network and the indexer, delete `indexer/activity.db`, and start from step 1. The database belongs to one network: a new network needs a new file.

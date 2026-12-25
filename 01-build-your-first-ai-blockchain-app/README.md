# Episode 1: Build Your First AI + Blockchain App

The finished code of episode 1 of the AI + Blockchain course on Tech Finds Daily.

A contract that counts transfers, a Python service that gives an opinion with a simple rule, and a React page that shows both, with the block it read.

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

In a new terminal. It puts the contract on your network and records the transfers of blocks 41 and 42, so start it once, on a fresh network.

```bash
cd chain
node scripts/setup.ts
cp contract.json ../web/src/
```

### 3. The service

Its API is at http://127.0.0.1:8025/docs

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 4. The page

Then open http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

Want to start again? Stop the network with Control + C, start it, and run step 2 again.

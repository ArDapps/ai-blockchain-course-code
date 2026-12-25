# Episode 2: Train a Model on Blockchain Activity

The finished code of episode 2 of the AI + Blockchain course on Tech Finds Daily.

The app from episode 1, with a trained model in place of the rule. The contract now counts people too, and the model tells two wallets with the same number of transfers apart.

The training data is synthetic: `data.py` makes it, labels included. The results describe this data and nothing else.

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

In a new terminal. It puts the contract on your network and makes the transfers of both wallets.

```bash
cd chain
node scripts/setup.ts
cp contract.json ../web/src/
```

### 3. The data and the model

It makes 800 hours of activity, trains on 500, and prints how often the model is right.

```bash
cd service
uv run data.py
uv run train.py
```

### 4. The service

Its API is at http://127.0.0.1:8025/docs

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 5. The page

Then open http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

Want to start again? Stop the network with Control + C, start it, and run step 2 again.

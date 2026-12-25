# Episode 12: Build an AI Wallet Copilot That Asks Before It Acts

The finished code of episode 12 of the AI + Blockchain course by Bahaa Taha.

Episode 11's project, now with a wallet copilot at `/copilot`. You write one sentence, and gemma3:4b on your own computer turns it into a proposal: a recipient, an amount and a reason. `web/src/draft.ts` checks that proposal against your own words and takes a fingerprint of the payment (chain, from, to and value). `web/src/chain.ts` makes a test run before and reads the receipt after. `web/src/wallet.ts` asks MetaMask for three things: the local network, your address, and one payment. `web/src/Copilot.tsx` is the page. An approval belongs to one fingerprint: if the recipient or the amount changes, it's gone. The page never holds a key, and nothing is sent before you confirm it in MetaMask.

The chain is local (31337) with its public test accounts. This is a lesson, not a wallet for real money.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

### 0. Ollama and the model

Install Ollama from https://ollama.com/download (on a Mac or Linux: `curl -fsSL https://ollama.com/install.sh | sh`). Then download gemma3:4b, about 3.3 GB: it reads your sentence and writes the proposal.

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

### 2. The contract

In a new terminal. `setup.ts` puts ActivityLog on your network and makes the first sixteen payments. The chain then stands at block 17.

```bash
cd chain
node scripts/setup.ts
```

### 3. The indexer

Only for the scanner on the start page; the copilot doesn't need it. It reads every block into `activity.db`, and keeps running.

```bash
cd indexer
npm install
node --no-warnings index.ts
```

### 4. The data and the model

The same as in episode 2: the scanner the service loads when it starts.

```bash
cd service
uv run data.py
uv run train.py
```

### 5. The service

Ollama must be running (the app, or `ollama serve`). The copilot uses one route of the service, `/decide`, and that route only asks the local model. The service keeps running.

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 6. The page

Then open http://127.0.0.1:5173/copilot. The scanner from the earlier episodes is still at http://127.0.0.1:5173

```bash
cd web
npm install
npm run dev
```

The copilot needs MetaMask in your browser, from https://metamask.com. Make a separate browser profile for this course, and a wallet that is only for practice: in MetaMask, add a wallet, import an account, and paste the first private key that `npx hardhat node` printed. That key is public. Never use your own keys or your recovery phrase here, and never send real money to this account.

Then, on http://127.0.0.1:5173/copilot:

1. Click `Add the local network`, and approve it in MetaMask.
2. Click `Connect MetaMask`, and approve that too.
3. Write `Send 0.5 ETH to Sara for the design work`, and click `Write a draft`.
4. Check it, approve it, and send it. MetaMask asks you once more. Say no, and the chain stays at its block. Say yes, and it moves one block on.

Sara and Adam are two more of Hardhat's test accounts; they're in `contacts` in `web/src/draft.ts`. One payment is at most 1 ETH.

Started the network again? MetaMask still remembers the old one. In MetaMask's settings, clear the activity and nonce data of the test account, otherwise the next payment may wait forever.

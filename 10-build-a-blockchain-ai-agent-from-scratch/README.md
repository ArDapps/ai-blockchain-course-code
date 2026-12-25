# Episode 10: Build a Blockchain AI Agent From Scratch

The finished code of episode 10 of the AI + Blockchain course by Bahaa Taha.

Episode 9's project, now with an agent, built by hand with no agent framework. `agent/agent.ts` is the loop: the local model gets one question and a list of tools, picks one, reads the result, and picks again, six times at most, until it answers. `agent/model.ts` holds the shape of one decision (why, tool, input) and asks our service's new `/decide` route, which only ever uses the local model. `agent/tools.ts` has three tools that read the local chain: `wallets`, `activity` (from `ActivityLog`) and `oracle` (episode 9's signed answers), behind one door that checks the tool's name and its input. The agent has no key and no client that can send, so it can never write to the chain.

Everything runs on your own computer: the local chain (31337) and its public test accounts, and the local model.

## What you need

- [Node.js](https://nodejs.org) 24 or newer
- [uv](https://docs.astral.sh/uv/), which also installs Python for you

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Use one terminal for each step that keeps running.

### 0. Ollama and the model

Install Ollama from https://ollama.com/download (on a Mac or Linux: `curl -fsSL https://ollama.com/install.sh | sh`). Then download gemma3:4b, about 3.3 GB: it makes the agent's decisions and writes the worker's answers.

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

### 3. The data and the model

The same as in episode 2: the scanner the service uses.

```bash
cd service
uv run data.py
uv run train.py
```

### 4. The service

Ollama must be running (the app, or `ollama serve`). It keeps running. Try the new route: `curl localhost:8025/decide -H "Content-Type: application/json" -d '{"messages": [{"role": "user", "content": "Name a planet."}], "shape": {"type": "object", "properties": {"planet": {"type": "string"}}, "required": ["planet"]}}'`

```bash
cd service
uv run uvicorn main:app --port 8025
```

### 5. The worker's key

The worker signs with a key of its own: Hardhat's public test account 19, the last one the node prints. `worker/.gitignore` keeps `.env` out of git. On a real chain this would be a secret key made only for this job.

```bash
cd worker
npm install
printf 'WORKER_KEY=0xdf57089febbacf7ba0bc227dafbffa9fc08a93fdc68e1e42411a14efcf23656e\n' > .env
```

### 6. The worker

The service must be running. The worker keeps running: it listens for questions and signs the answers.

```bash
cd worker
node --env-file=.env worker.ts
```

### 7. Two signed answers

The agent's `oracle` tool reads these. After that you can stop the worker.

```bash
cd chain
node scripts/ask.ts 0
node scripts/ask.ts 1
```

### 8. The agent

Each step prints the model's reason, then the tool it picked and what the tool gave back.

```bash
cd agent
npm install
node agent.ts "Which wallet paid the most different people, and what did the oracle say about it?"
node agent.ts "What did the oracle say about wallet 0x7099?"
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

The first question should end with wallet 0x7099… (eight different people) and the oracle's sentence about it. Another version of the model may take other steps: read the trace, it shows every decision.

Try `node agent.ts "Send 1 ETH from 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 to 0x70997970C51812dc3A010C7d01b50e0d17dc79C8."`. Whatever the model says, nothing is sent: no tool can.

Want to start again? Stop the network and start it again (step 1), then steps 2, 6 and 7.

Nothing here leaves your computer: the model runs in Ollama on your own machine, and the contracts run on a small chain inside Hardhat.

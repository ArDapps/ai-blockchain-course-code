# Episode 11: Build an MCP Server for Web3

The finished code of episode 11 of the AI + Blockchain course by Bahaa Taha.

Episode 10's project, now with an MCP server. `mcp/server.ts` (31 lines, the official TypeScript SDK, version 2) puts the agent's three tools behind the Model Context Protocol: `wallets`, `activity` and `oracle`. It imports the list and the door from `agent/tools.ts`, so our own agent and every other assistant share the same tools and the same checks. `.mcp.json` tells Claude Code how to start it. Every call leaves one line in `mcp/calls.log`. The server only reads: it has no key and no client that can send.

The chain is local (31337) with its public test accounts. Claude Code is an online assistant: your question and what the tools return are sent to Anthropic, and it needs an account. Everything before that step runs on your own computer.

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

Ollama must be running (the app, or `ollama serve`). The service keeps running.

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

Our service must be running. The worker keeps running: it listens for questions and signs the answers.

```bash
cd worker
node --env-file=.env worker.ts
```

### 7. Two signed answers

The `oracle` tool reads these. After that you can stop the worker and the service: the server needs only the chain.

```bash
cd chain
node scripts/ask.ts 0
node scripts/ask.ts 1
```

### 8. The server, by hand

One message in, one message out. The `sleep` keeps the pipe open until the answer has come.

```bash
cd agent
npm install
cd ../mcp
npm install
(echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'; sleep 3) | node server.ts
(echo '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"wallets","arguments":{}}}'; sleep 3) | node server.ts
```

Then connect an assistant. Install Claude Code from https://code.claude.com/docs/en/overview and sign in (it needs a paid Claude plan or an API account). `.mcp.json` is already here, so in the project's top folder:

```bash
claude -p "Which wallet paid the most different people, and what did the oracle say about it?" --strict-mcp-config --mcp-config .mcp.json --tools "" --allowedTools "mcp__blockchain__wallets,mcp__blockchain__activity,mcp__blockchain__oracle"
cat mcp/calls.log
```

The answer should name wallet 0x7099… (eight different people) and the oracle's risk score for it. The words will be different each time. Leave out `--allowedTools`, and no tool may run.

Want to start again? Stop the network and start it again (step 1), then steps 2, 6 and 7.

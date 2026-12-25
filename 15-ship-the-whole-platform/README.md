# Episode 15: Ship the Whole Platform

The finished code of episode 15 of the AI + Blockchain course by Bahaa Taha.

The last episode: everything from episodes 1 to 14, started with one command. `compose.yaml` describes the parts, and `docker/` holds a recipe for each kind of box: Node, Python and the page. Setup brings the contracts onto a new chain once; the others wait for it. The indexer and the worker give a sign of life every second, and the home page shows all seven parts, running or not.

The chain is local (31337) with its public test accounts. It lives in memory: when its box stops, everything on it is gone.

What is still missing before real money: a real network, keys in a safe, an audit of the contracts, a model that learned from real data, a prover whose soundness is guaranteed, and a login with limits and alarms.

## What you need

- [Docker Desktop](https://www.docker.com/products/docker-desktop/), and about 10 GB of free disk space. No Node, Python or Scarb: they're in the boxes
- [Ollama](https://ollama.com) on your computer, outside Docker, with `ollama pull gemma3:4b` and `ollama pull all-minilm`. Without it, one card stays red, and the written explanations and the assistant don't answer

Everything runs on your own machine, on a local test network. Don't use these accounts or keys on a real network.

## Run it

Everything runs in one terminal.

### 1. The worker's key

It isn't in the code, on purpose. This one is a public test account of Hardhat (number 19), so you may use it here and nowhere else.

```bash
cd worker
printf 'WORKER_KEY=0xdf57089febbacf7ba0bc227dafbffa9fc08a93fdc68e1e42411a14efcf23656e\n' > .env
```

### 2. Everything

The first time takes some minutes, because Docker downloads and builds. After that, it's seconds. Then open http://127.0.0.1:8080.

```bash
docker compose up -d --build
```

Useful, all in this folder:

- `docker compose logs --tail 20 worker` shows what a part says. Look there first when a card stays red.
- `docker compose stop service` and `docker compose start service` turn one part off and on.
- `docker compose down` takes the boxes away. With `--volumes`, the database goes, too.

MetaMask runs in your browser, so it uses http://127.0.0.1:8545, as before.

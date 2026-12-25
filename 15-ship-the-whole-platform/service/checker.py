import hashlib
import json
import math
import subprocess
import sys
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request

LOADER = "04d4e90636f0a038"
FIELD = 2**251 + 17 * 2**192 + 1


def number(words: list[int]) -> int:
    return sum(word << 32 * place for place, word in enumerate(words))


def read(file: str) -> dict:
    run = subprocess.run(
        ["scarb", "verify", "--proof-file", file],
        capture_output=True, text=True,
    )
    if run.returncode != 0:
        raise ValueError("This proof isn't valid")
    claim = json.loads(Path(file).read_text())["claim"]
    memory = claim["public_data"]["public_memory"]
    loader = hashlib.sha256(json.dumps(memory["program"]).encode())
    if not loader.hexdigest().startswith(LOADER):
        raise ValueError("Not the loader we know")
    output = [number(words) for _, words in memory["output"]]
    if len(output) != 7:
        raise ValueError("Not an answer from a wallet model")
    _, _, program, payments, people, points, review = output
    if points > FIELD // 2:
        points -= FIELD
    return {
        "program": f"0x{program:064x}",
        "payments": payments,
        "people": people,
        "score": round(1 / (1 + math.exp(-points / 100_000_000)), 2),
        "review": review == 1,
    }


app = FastAPI(title="Proof checker")
SHARED = Path("../shared")


@app.get("/registry")
def registry():
    return json.loads((SHARED / "registry.json").read_text())


@app.get("/parts")
def parts():
    now = time.time() * 1000
    alive = {}
    for name in ["indexer", "worker"]:
        beat = SHARED / f"{name}.alive"
        alive[name] = beat.exists() and now - float(beat.read_text() or 0) < 5000
    return alive


@app.post("/check")
async def check(request: Request):
    Path("received.json").write_bytes(await request.body())
    try:
        return read("received.json")
    except ValueError as problem:
        raise HTTPException(400, str(problem))


if __name__ == "__main__":
    print(json.dumps(read(sys.argv[1]), indent=2))

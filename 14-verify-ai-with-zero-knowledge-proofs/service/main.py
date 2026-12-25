import json
import sqlite3
import subprocess
from contextlib import closing
from functools import cache
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from assistant import answer
from explain import explain
from gateway import Stopped, ask as ask_model, health
from record import fingerprint

app = FastAPI(title="Wallet risk scanner")
saved = joblib.load("model-1.joblib")
made_by = fingerprint("model-1.joblib")


class Reading(BaseModel):
    chain: int
    count: int = Field(ge=0)
    peers: int = Field(ge=0)


@app.post("/review")
def review(reading: Reading):
    if reading.peers > reading.count:
        raise HTTPException(422, "More people than transfers")
    row = pd.DataFrame([{"count": reading.count, "peers": reading.peers}])
    model = saved["model"]
    score = float(model.predict_proba(row)[0, 1])
    count, peers = model.coef_[0]
    reasons = {
        "start": model.intercept_[0],
        "payments": count * reading.count,
        "people": peers * reading.peers,
    }
    return {
        "score": round(score, 2),
        "limit": saved["limit"],
        "review": score >= saved["limit"],
        "version": saved["version"],
        "model": made_by,
        "points": round(float(sum(reasons.values())), 2),
        "reasons": {
            name: round(float(value), 2) for name, value in reasons.items()
        },
    }


@app.post("/prove")
def prove(reading: Reading):
    question = f"{reading.count},{reading.peers}"
    run = subprocess.run(
        ["scarb", "prove", "--execute", "--arguments", question],
        cwd="../proof", capture_output=True, text=True, check=True,
    )
    place = run.stdout.split("Saving proof to: ")[1].strip()
    return FileResponse(Path("../proof") / place)


DATABASE = "file:../indexer/activity.db?mode=ro"

WALLETS = """
SELECT sender AS wallet, COUNT(*) AS count,
       COUNT(DISTINCT receiver) AS peers
FROM payments JOIN blocks ON blocks.hash = payments.block
WHERE live = 1
  AND time > (SELECT MAX(time) FROM blocks WHERE live = 1) - 3600
GROUP BY sender ORDER BY sender DESC
"""
BLOCKS = """
SELECT hash, number, live, COUNT(position) AS payments
FROM blocks LEFT JOIN payments ON payments.block = blocks.hash
WHERE number > (SELECT MAX(number) FROM blocks WHERE live = 1) - 6
GROUP BY hash ORDER BY number, live
"""
PAYMENTS = """
SELECT block, position, number, time, live, sender, receiver
FROM payments JOIN blocks ON blocks.hash = payments.block
ORDER BY number DESC, live DESC, position LIMIT 8
"""
EDGES = """
SELECT sender, receiver, COUNT(*) AS payments
FROM payments JOIN blocks ON blocks.hash = payments.block
WHERE live = 1
  AND time > (SELECT MAX(time) FROM blocks WHERE live = 1) - 3600
GROUP BY sender, receiver
"""
SEEN = """
SELECT MIN(number) AS first, MAX(number) AS last, MAX(time) AS time
FROM blocks WHERE live = 1
"""


def facts_of(wallet: dict) -> dict:
    return {
        "needs_review": wallet["review"],
        "score": wallet["score"],
        "payments": wallet["count"],
        "different_people": wallet["peers"],
        "points_from_payments": wallet["reasons"]["payments"],
        "points_from_people": wallet["reasons"]["people"],
        "points_total": wallet["points"],
    }


@cache
def explained(facts: str, allow_cloud: bool) -> dict:
    return explain(json.loads(facts), allow_cloud)


@app.get("/health")
def models():
    return health()


@app.get("/activity")
def activity(cloud: bool = False):
    with closing(sqlite3.connect(DATABASE, uri=True)) as db:
        db.row_factory = sqlite3.Row
        db.execute("BEGIN")
        blocks, payments, wallets, edges = (
            [dict(row) for row in db.execute(question)]
            for question in (BLOCKS, PAYMENTS, WALLETS, EDGES)
        )
        seen = dict(db.execute(SEEN).fetchone())
    for wallet in wallets:
        reading = Reading(chain=31337, count=wallet["count"], peers=wallet["peers"])
        wallet.update(review(reading))
        facts = facts_of(wallet)
        try:
            wallet.update(explained(json.dumps(facts), cloud))
        except Stopped as stop:
            wallet.update({"sentence": None, "stopped": str(stop)})
    return {
        "seen": seen, "wallets": wallets, "edges": edges,
        "blocks": blocks, "payments": payments,
    }


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=300)


@app.post("/ask")
def ask(asked: Question):
    return answer(asked.question)


@app.post("/verdict")
def verdict(reading: Reading):
    wallet = {"count": reading.count, "peers": reading.peers, **review(reading)}
    return explained(json.dumps(facts_of(wallet)), False)


class Turn(BaseModel):
    messages: list[dict]
    shape: dict


@app.post("/decide")
def decide(turn: Turn):
    return ask_model("gemma3:4b", turn.messages, turn.shape, False)

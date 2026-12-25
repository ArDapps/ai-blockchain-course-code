import sqlite3
from contextlib import closing

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Tech Finds Daily | Activity review")
saved = joblib.load("model-1.joblib")


class Reading(BaseModel):
    chain: int
    count: int = Field(ge=0)
    peers: int = Field(ge=0)


@app.post("/review")
def review(reading: Reading):
    if reading.peers > reading.count:
        raise HTTPException(422, "More people than transfers")
    row = pd.DataFrame([{"count": reading.count, "peers": reading.peers}])
    score = float(saved["model"].predict_proba(row)[0, 1])
    return {
        "score": round(score, 2),
        "limit": saved["limit"],
        "review": score >= saved["limit"],
        "version": saved["version"],
    }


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


@app.get("/activity")
def activity():
    with closing(sqlite3.connect(DATABASE, uri=True)) as db:
        db.row_factory = sqlite3.Row
        db.execute("BEGIN")
        blocks, payments, wallets = (
            [dict(row) for row in db.execute(question)]
            for question in (BLOCKS, PAYMENTS, WALLETS)
        )
    for wallet in wallets:
        reading = Reading(chain=31337, count=wallet["count"], peers=wallet["peers"])
        wallet.update(review(reading))
    return {"blocks": blocks, "payments": payments, "wallets": wallets}

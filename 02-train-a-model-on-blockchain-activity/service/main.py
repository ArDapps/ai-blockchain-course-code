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

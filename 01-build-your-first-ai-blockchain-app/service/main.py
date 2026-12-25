import asyncio

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Tech Finds Daily | Activity review")


class Reading(BaseModel):
    chain: int
    block: int = Field(ge=0)
    count: int = Field(ge=0)


@app.post("/review")
async def review(reading: Reading):
    if reading.block == 41:
        await asyncio.sleep(2)  # a slow answer, on purpose
    score = round(min(reading.count / 10, 1), 2)
    return {
        "block": reading.block,
        "score": score,
        "review": score >= 0.6,
        "version": "rule-1",
    }

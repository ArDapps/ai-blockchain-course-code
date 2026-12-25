import os
import time

import httpx

LOCAL = os.environ.get("OLLAMA", "http://127.0.0.1:11434")
CLOUD = os.environ.get("CLOUD_URL", "")
KEY = os.environ.get("CLOUD_KEY", "")
CLOUD_MODEL = os.environ.get("CLOUD_MODEL", "")


def health() -> dict:
    try:
        httpx.get(f"{LOCAL}/api/tags", timeout=2).raise_for_status()
        up = True
    except httpx.HTTPError:
        up = False
    return {"local": up, "cloud": bool(KEY)}


class Stopped(Exception):
    pass


def local(model: str, messages: list, schema: dict, tokens: int) -> str:
    reply = httpx.post(
        f"{LOCAL}/api/chat",
        json={
            "model": model,
            "messages": messages,
            "format": schema,
            "stream": False,
            "options": {"temperature": 0, "seed": 7, "num_predict": tokens},
        },
        timeout=60,
    )
    reply.raise_for_status()
    return reply.json()["message"]["content"]


def cloud(messages: list, schema: dict) -> str:
    if not KEY:
        raise Stopped("No cloud key on the server.")
    reply = httpx.post(
        f"{CLOUD}/v1/chat/completions",
        headers={"Authorization": f"Bearer {KEY}"},
        json={
            "model": CLOUD_MODEL,
            "messages": messages,
            "temperature": 0,
            "response_format": {
                "type": "json_schema",
                "json_schema": {"name": "answer", "schema": schema},
            },
        },
        timeout=60,
    )
    reply.raise_for_status()
    return reply.json()["choices"][0]["message"]["content"]


def embed(texts: list) -> list:
    reply = httpx.post(
        f"{LOCAL}/api/embed",
        json={"model": "all-minilm", "input": texts},
        timeout=60,
    )
    reply.raise_for_status()
    return reply.json()["embeddings"]


def ask(
    model: str, messages: list, schema: dict, allow_cloud: bool, tokens: int = 300
) -> dict:
    start = time.monotonic()
    try:
        text = local(model, messages, schema, tokens)
        where = "local"
    except httpx.ConnectError:
        if not allow_cloud:
            raise Stopped("The local model is offline, and the cloud isn't allowed.")
        text = cloud(messages, schema)
        where = "cloud"
    seconds = round(time.monotonic() - start, 1)
    return {"text": text, "where": where, "seconds": seconds}

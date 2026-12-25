import json
from pathlib import Path

from gateway import embed

DOCS = Path("../chain/ActivityLog.md")
INDEX = Path("index.json")


def chunks() -> list[dict]:
    found = []
    for part in DOCS.read_text().split("\n## ")[1:]:
        name, text = part.split("\n", 1)
        found.append({"id": name, "text": text.strip()})
    return found


def similarity(a: list, b: list) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    size = (sum(x * x for x in a) * sum(y * y for y in b)) ** 0.5
    return round(dot / size, 2)


def build():
    found = chunks()
    vectors = embed([chunk["text"] for chunk in found])
    for chunk, vector in zip(found, vectors):
        chunk["vector"] = vector
    INDEX.write_text(json.dumps(found))
    print(len(found), "chunks saved")


def search(question: str, top: int = 3) -> list[dict]:
    if not INDEX.exists():
        build()
    [asked] = embed([question])
    found = json.loads(INDEX.read_text())
    for chunk in found:
        chunk["score"] = similarity(asked, chunk.pop("vector"))
    found.sort(key=lambda chunk: chunk["score"], reverse=True)
    return [chunk for chunk in found[:top] if chunk["score"] >= 0.2]


if __name__ == "__main__":
    build()

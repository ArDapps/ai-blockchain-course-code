import hashlib
import json
from pathlib import Path


def fingerprint(file: str) -> str:
    content = Path(file).read_bytes()
    return "0x" + hashlib.sha256(content).hexdigest()


if __name__ == "__main__":
    record = {
        "name": "wallet-risk",
        "version": "model-1",
        "model": fingerprint("model-1.joblib"),
        "data": fingerprint("activity.csv"),
    }
    text = json.dumps(record, indent=2)
    Path("record.json").write_text(text)
    print(text)

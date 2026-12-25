import hashlib
import json
from pathlib import Path

PROGRAM = "0x067141513caa95be6750e20924176a1f61a08cbea0c961c932ae533c1c877248"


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
    Path("../shared/record.json").write_text(text)
    print(text)
    program = record | {"version": "model-1-cairo", "model": PROGRAM}
    Path("../shared/program.json").write_text(json.dumps(program, indent=2))

import json
import subprocess
from pathlib import Path

CHAIN = Path("../chain")


def run(command: list) -> subprocess.CompletedProcess:
    return subprocess.run(command, cwd=CHAIN, capture_output=True, text=True)


def verdict(claim: dict) -> tuple[str, str]:
    done = run(["npx", "hardhat", "test", "solidity", "--grep", claim["id"]])
    if claim["id"] not in done.stdout:
        return "not tested", "no test has this id"
    if done.returncode == 0:
        return "confirmed", "its test passed"
    errors = [line.strip() for line in done.stdout.splitlines() if "Error:" in line]
    return "refuted", errors[0]


def slither() -> list[str]:
    done = run(["slither", "contracts/ActivityLog.sol", "--json", "-"])
    found = json.loads(done.stdout)["results"].get("detectors", [])
    return [item["description"].strip() for item in found]


def report() -> str:
    claims = json.loads(Path("review.json").read_text())
    lines = [
        "# Review of ActivityLog.sol",
        "",
        "| Claim | Check | Verdict | Evidence |",
        "| --- | --- | --- | --- |",
    ]
    verdicts = []
    for claim in claims:
        result, evidence = verdict(claim)
        verdicts.append(result)
        lines.append(f"| {claim['says']} | {claim['check']} | {result} | {evidence} |")
    confirmed, refuted = verdicts.count("confirmed"), verdicts.count("refuted")
    lines += ["", f"Confirmed: {confirmed}. Refuted: {refuted}."]
    findings = slither()
    lines += ["", "## Slither", f"{len(findings)} findings."]
    lines += [f"- {finding}" for finding in findings]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    text = report()
    Path("report.md").write_text(text)
    print(text)

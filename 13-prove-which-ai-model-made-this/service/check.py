from explain import explain

LOUD = {
    "needs_review": True, "score": 0.7,
    "payments": 8, "different_people": 8,
    "points_from_payments": 8.06, "points_from_people": 7.89,
    "points_total": 0.85,
}
QUIET = {
    "needs_review": False, "score": 0.01,
    "payments": 8, "different_people": 2,
    "points_from_payments": 8.06, "points_from_people": 1.97,
    "points_total": -5.07,
}
EMPTY = {
    "needs_review": None, "score": None,
    "payments": 0, "different_people": 0,
    "points_from_payments": None, "points_from_people": None,
    "points_total": None,
}
CASES = [(LOUD, "payments"), (QUIET, "payments"), (EMPTY, None)]

right = 0
for facts, expected in CASES:
    sentence = explain(facts, False)["sentence"]
    if expected is None:
        ok = sentence is None
    else:
        ok = sentence is not None and expected in sentence
    right += ok
    print("right" if ok else "WRONG", "|", sentence)
print(f"{right} of {len(CASES)} right")

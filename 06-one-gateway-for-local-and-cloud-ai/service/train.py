import joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score

activity = pd.read_csv("activity.csv")
train = activity[:500]
tune = activity[500:650]
test = activity[650:]


def measure(name, rows, alerts):
    right = precision_score(rows["review"], alerts, zero_division=0)
    found = recall_score(rows["review"], alerts)
    print(f"{name}: {sum(alerts)} alerts, {right:.0%} right, {found:.0%} found")


measure("rule-1", tune, tune["count"] / 10 >= 0.6)

features = ["count", "peers"]
model = LogisticRegression()
model.fit(train[features], train["review"])

scores = model.predict_proba(tune[features])[:, 1]
for limit in [0.2, 0.35, 0.5, 0.65]:
    measure(f"limit {limit}", tune, scores >= limit)

limit = 0.35
final = model.predict_proba(test[features])[:, 1]
measure("rule-1 on new hours", test, test["count"] / 10 >= 0.6)
measure("model-1 on new hours", test, final >= limit)

saved = {"model": model, "limit": limit, "version": "model-1"}
joblib.dump(saved, "model-1.joblib")

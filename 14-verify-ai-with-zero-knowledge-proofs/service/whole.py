import math

import joblib
import pandas as pd

saved = joblib.load("model-1.joblib")
model = saved["model"]
payment, person = (round(weight * 100_000_000) for weight in model.coef_[0])
start = round(model.intercept_[0] * 100_000_000)
print(payment, person, start)

limit = math.log(saved["limit"] / (1 - saved["limit"]))
limit = math.ceil(limit * 100_000_000)
print(limit)

data = pd.read_csv("activity.csv")[["count", "peers"]]
scores = model.predict_proba(data)[:, 1]
points = payment * data["count"] + person * data["peers"] + start
same = (points >= limit) == (scores >= saved["limit"])
print(same.value_counts())

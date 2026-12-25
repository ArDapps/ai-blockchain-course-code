import numpy as np
import pandas as pd

rng = np.random.default_rng(7331)
hours = 800

count = rng.poisson(7, hours)
peers = rng.binomial(count, 0.45)
noise = rng.normal(0, 1.8, hours)
review = (count + peers + noise > 15).astype(int)

activity = pd.DataFrame({
    "hour": range(hours),
    "count": count,
    "peers": peers,
    "review": review,
})
activity.to_csv("activity.csv", index=False)

print(activity.head())
print(activity["review"].value_counts())

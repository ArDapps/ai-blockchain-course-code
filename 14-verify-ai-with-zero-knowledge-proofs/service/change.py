from pathlib import Path

import joblib

model = joblib.load("model-1.joblib")["model"]
file = bytearray(Path("model-1.joblib").read_bytes())
at = file.index(model.coef_.tobytes()) + 7
file[at] += 128
Path("changed/model-1.joblib").write_bytes(file)
print(joblib.load("changed/model-1.joblib")["model"].coef_)

import numpy as np

days = np.array(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
bread = np.array([30, 25, 28, 32, 40, 55, 20])

money = bread * 2.5
print(money.sum(), bread.mean().round(1), bread.max())

best = bread.argmax()
print(days[best])

busy = bread > 30
print(days[busy])

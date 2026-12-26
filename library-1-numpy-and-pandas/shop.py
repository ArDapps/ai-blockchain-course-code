import pandas as pd

sales = pd.read_csv("sales.csv")
sales["money"] = sales["quantity"] * sales["price"]

by_product = sales.groupby("product")["money"].sum().sort_values(ascending=False)
by_day = sales.groupby("day")["money"].sum()

print(by_product)
print("Best day:", by_day.idxmax(), by_day.max())
by_product.to_csv("by_product.csv")

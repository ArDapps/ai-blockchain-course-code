"""What our shopping costs."""
import json

def cost(item):
    return item["price"] * item["amount"]

items = json.loads(open("list.json").read())
for item in items:
    print(f"{item['name']}: {cost(item)} euros")

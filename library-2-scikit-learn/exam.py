import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.tree import DecisionTreeClassifier

students = pd.read_csv("students.csv")
X = students[["hours", "sleep"]]
y = students["passed"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=7, stratify=y
)

model = LogisticRegression()
model.fit(X_train, y_train)

new = pd.DataFrame({"hours": [2, 6, 9], "sleep": [8, 7, 5]})
print(model.predict(new))
print(model.score(X_train, y_train))
print(model.score(X_test, y_test))

full = DecisionTreeClassifier(random_state=7)
print(cross_val_score(full, X, y, cv=5).mean())
print(cross_val_score(model, X, y, cv=5).mean())

print(model.predict_proba(new).round(2))
print(confusion_matrix(y_test, model.predict(X_test)))
print(cross_val_score(DummyClassifier(), X, y, cv=5).mean())

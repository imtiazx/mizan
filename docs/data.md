# The data

Everything in `public/data/` is synthetic. No real person, company or product is in it.
The pages compute the same rows in the browser, and a test fails if file and page disagree.

| File | Rows | Columns | Used in |
|---|---|---|---|
| `requests.csv` | 3,000 | id, set (`test` or `live`), group, text | Chapters 3, 11 |
| `library.csv` | 20 | id, issued, replaced_by, title, text | Chapter 6 |
| `questions.csv` | 13 | question_id, question, rewritten, document, grade (1 or 2) | Chapter 6 |
| `sorter.csv` | 900 | id, region, part_is_healthy, score, score_after_asking | Chapter 8 |
| `judge.csv` | 240 | id, engineer, judge, strict_judge | Chapter 5 |
| `confidence.csv` | 1,200 | id, climate, confidence, right | Chapter 8 |
| `trials.csv` | 30 | id, try_1 to try_8 | Chapter 9 |
| `fleet.csv` | 240 | id, comes_back, market, part, soft, weather, week, shop | Chapter 10 |

## How it was made

- **Requests**: sentence templates per group, filled from word lists.
- **Scores, labels, confidence, cars**: drawn from chosen distributions with a fixed seed. The recipes
  are in `lib/labs.ts`.
- **Documents, claims, agent runs, repair orders**: written by hand.

## What was put in on purpose

| File | Planted fault |
|---|---|
| `library.csv` | A replaced bulletin that matches the question better than the current one |
| `judge.csv` | A judge that approves most wrong claims |
| `sorter.csv` | Healthy parts from cold regions score about 0.2 lower |
| `confidence.csv` | Answers from cold climates that are right far less often than claimed |
| `trials.csv` | Success that varies from try to try |
| `fleet.csv` | One bad production period, hidden behind weather and country |

## Limits

- The gaps are larger than you would usually meet. They are meant to be seen.
- Templates sound alike. Do not train anything on them.
- Voltages, part numbers, prices and procedures are invented. Never use them on a real car.

## Check my work in Python

```python
import pandas as pd
from sklearn.metrics import cohen_kappa_score

j = pd.read_csv("judge.csv")
print(cohen_kappa_score(j.engineer, j.judge))         # 0.41
print(cohen_kappa_score(j.engineer, j.strict_judge))  # 0.70

s = pd.read_csv("sorter.csv")
h = s[s.part_is_healthy]
print((h.score >= 0.55).groupby(h.region).mean())     # cold 0.52, mild 0.93

f = pd.read_csv("fleet.csv")
print(f.groupby("week").comes_back.mean() / f.comes_back.mean())  # 12 to 15: 3.15
```

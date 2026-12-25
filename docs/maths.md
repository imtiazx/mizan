# The maths

Every formula lives in `lib/math.ts` and is checked in `tests/`.
You need fractions, percentages and a little patience.

## Testing

**Will I notice a fault?** `chanceToCatch(p, n)`: P = 1 - (1 - p)^n

A fault hits 3 in 100 requests. One test misses it with chance 0.97. Fifteen tests all miss it
with chance 0.97^15 = 0.63. So you notice it only 37% of the time.

**What could still hide?** `couldHide(n)`: p_max = 1 - 0.05^(1/n), roughly 3 / n

You ran 30 tests and none failed. The true failure rate could still be about 10%.

**How far off is my score?** `wilson(k, n)`: the Wilson score interval

36 of 40 passed. That is 90%, and the believable range is 77% to 96%. The Wilson interval
is used because the simpler textbook formula breaks when few or no tests fail.

**One honest average.** `stratified(parts)`: sum of share x failed / tested

Rare groups are tested more than they occur, so each group counts by its real share.

## Search

**Precision@k**: useful results in the first k, divided by k.
**Recall@k**: useful results in the first k, divided by all useful ones.
**MRR**: 1 / position of the first useful result, averaged over questions.
**nDCG@k**: gain (2^grade - 1) divided by log2(position + 1), added up, then divided by the best
possible total. 1 means a perfect order.

The search engine (`retrieve.ts`) offers three methods. *Match words* is BM25. *Match likeness*
compares three-letter pieces with TF-IDF and cosine similarity, a small stand-in for the neural
embeddings a real product would use. *Combine both* is reciprocal rank fusion.

The 3D picture uses principal component analysis to squeeze hundreds of dimensions into three.
Very close points are then nudged apart so that you can see them.

## Grounding and judges

**Faithfulness**: supported claims / all claims. In chapter 5, 5 / 8 = 63%.

**Cohen's kappa**: (agreement - luck) / (1 - luck)

The first judge agrees with engineers 85% of the time. Luck alone would give 75%, because most
claims are fine. So kappa is only 0.41.

## Classification and fairness

**Precision**: of the cases flagged, how many were right.
**Recall**: of the cases that should have been found, how many were.
**Equal opportunity gap**: the difference in recall between two groups. Used in chapter 8,
because the harm is a healthy part that nobody recognizes.
**Demographic parity gap**: the difference in how often each group is selected.

These cannot all be zero at once when groups differ in need. Choosing one is a decision about
values, so say why.

## Agents

**pass@k**: chance that at least one of k tries works.
**pass^k**: chance that all k tries work. With c successes in n runs: C(c, k) / C(n, k), averaged
over tasks. It comes from [τ-bench](https://arxiv.org/abs/2406.12045).

If an agent works 80% of the time, five customers in a row are all served 0.8^5 = 33% of the
time.

## Confidence

**Calibration error (ECE)**: group answers by stated confidence, take the gap between stated and
actual accuracy, and average the gaps weighted by group size.
**Brier score**: average of (confidence - result) squared. 0 is perfect. Always saying 50% gives
0.25. Chapter 8 uses it on the reader.

## Comparing versions

**McNemar's test**: run both versions on the same cases and look only at those that changed.
14 fixed and 3 broken gives p = 0.013. 6 fixed and 4 broken gives p = 0.75, which is luck.

## Money, chains and groups

**Threshold from cost**: with $140 for a detour and $790 for a wasted part, test first above
140 / (140 + 790) = 0.15, if the score is a true probability.
**Chain**: n steps that each work with chance p all work with p^n. 0.98^20 = 0.67.
**Lift**: share in the group / share overall. 48 of 61 against 60 of 240 is 3.1.

## After launch

**Alarm line**: p0 + 3 x sqrt(p0 (1 - p0) / n)

The upper limit of a p-chart, used in factories for a century. Mizan rings after two days in a
row above the line, and never draws a line for a normal rate below 1%.

## Where the simulation is simpler than life

- Controls work independently here. Real ones often share a blind spot, so real layers are weaker.
- Failure rates are chosen by the author to teach something. They describe no real product.
- An attack has a fixed strength. Real attackers learn from each try.

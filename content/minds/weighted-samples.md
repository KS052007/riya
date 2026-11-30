---
title: Honest Totals: Reading a Business Dataset with Sample Weights
slug: honest-totals-sample-weights
excerpt: Most business datasets you are handed are samples, not the whole company. Learn how weights turn sample rows into company-level numbers, why shares must be weighted too, and the checks that stop a wrong total reaching your slides.
tags: Data, Business Analytics, Tutorial
author: Binary Minds
publishedAt: 2026-11-30T09:00:00.000Z
---

You open a business dataset, sum the revenue column, and get a number that looks nothing like the company's annual report. Nothing is broken. You are looking at a **sample**: a manageable set of rows that stands in for millions of real transactions. To get back to company-level numbers, each row carries a **weight** that says how many real orders it represents.

This Mind is about reading that kind of data honestly: totals, shares and rates that you can defend in front of a judge or a manager.

## Why datasets come as samples

A real retailer may process millions of orders a year. Sharing all of them is slow, heavy and often unnecessary. A well-built sample keeps the shape of the business while staying small enough to open in a spreadsheet.

The catch: some kinds of rows are sampled more heavily than others. A sample might keep every rare online return but only one in fifty ordinary store orders. If you count rows directly, the rare cases look far more common than they are.

> [!info] A weight answers one question: "How many real records does this row stand for?" A row with weight 40 represents 40 orders like it.

## The one rule: weight before you add

Every total you report should be a **weighted** total. In Python with pandas, that is one extra multiplication before you sum.

```python
import pandas as pd

orders = pd.read_excel("dataset.xlsx", sheet_name="orders")

# Revenue each sample row represents at company level
orders["revenue_weighted"] = orders["sold_value"] * orders["weight"]

revenue_by_year = orders.groupby("year")["revenue_weighted"].sum()
print(revenue_by_year / 1e7)   # in crore
```

The same idea works for counts. The number of real orders is the **sum of the weights**, not the number of rows.

```python
orders_by_year = orders.groupby("year")["weight"].sum()
```

Column names differ between datasets. Always read the data dictionary first and find out which column is the weight and what it applies to.

## Shares and rates need weights too

This is where most mistakes happen. Suppose you want the share of orders placed online. Taking the plain average of an "is online" column gives you the share of **sample rows** that are online, which is not the same thing.

The weighted share is the weighted count of online orders divided by the weighted count of all orders:

```python
orders["is_online"] = (orders["channel"] == "Online").astype(int)

def weighted_share(df, flag):
    return (df[flag] * df["weight"]).sum() / df["weight"].sum()

online_share = orders.groupby("year").apply(weighted_share, flag="is_online")
```

Use the same pattern for any "percentage of orders" metric: share sold at a discount, return rate, share of customers in an age band.

If a share is measured in **money** rather than in orders, weight by money. "Share of revenue sold below full price" divides weighted discounted revenue by weighted total revenue:

```python
discounted = orders["revenue_weighted"].where(orders["on_discount"] == 1, 0)
share_of_revenue_discounted = discounted.sum() / orders["revenue_weighted"].sum()
```

> [!warning] Order share and revenue share answer different questions. "40% of orders were discounted" and "40% of revenue was discounted" can both be true of different businesses. State which one you mean on every chart.

## The average-of-percentages trap

Imagine two stores (a made-up example):

- Store A: 900 orders, 10% returned
- Store B: 100 orders, 50% returned

The average of the two percentages is 30%. The true return rate is (90 + 50) / 1,000 = **14%**. The small store pulls the simple average far away from reality.

The fix is always the same: **divide totals, do not average ratios**. Sum the numerators, sum the denominators, then divide once.

```python
stores = pd.DataFrame({
    "orders": [900, 100],
    "returned": [90, 50],
})
wrong = (stores["returned"] / stores["orders"]).mean()     # 0.30
right = stores["returned"].sum() / stores["orders"].sum()  # 0.14
```

## Partial years

Datasets often stop part-way through the current year. A year that covers January to August cannot be compared directly with a full year. Two common approaches:

- **Annualise**: scale the partial year to twelve months. If the dataset already does this through its weights, do not scale it a second time.
- **Compare like with like**: compare January to August of this year with January to August of last year.

Be careful with seasonal businesses. If most sales happen in October and November, eight months scaled up by 12/8 will understate the year. Say which method you used and why.

> [!success] Write the method under the chart in one line, for example: "Revenue is weighted to company level; 2026 is annualised as provided in the dataset."

## The same thing in Excel

You do not need Python for any of this. Two formulas cover most cases.

```text
Weighted total revenue for a year:
=SUMPRODUCT((Year=2025) * SoldValue * Weight)

Weighted share of online orders for a year:
=SUMPRODUCT((Year=2025) * (Channel="Online") * Weight)
 / SUMPRODUCT((Year=2025) * Weight)
```

Here `Year`, `SoldValue`, `Weight` and `Channel` are named ranges for those columns. A pivot table also works: add a helper column for `SoldValue * Weight` and sum that instead of the raw value.

## Check your totals before you trust them

Before any number goes into a report, reconcile it with something you already know.

- If the case material publishes a yearly revenue or a share, your weighted figure should land close to it.
- If it does not, find out why before moving on. The usual causes are a missed weight, a filter left on, or double-counting the partial-year scaling.
- Keep a small "checks" table in your workings: your number, the published number, the difference.

A judge who sees that you reconciled your totals trusts every number that follows.

## Quick recap

- Sample rows are not the company. Multiply by the weight before you add.
- Counts are sums of weights; shares are weighted numerators over weighted denominators.
- Divide totals; never average percentages.
- Treat partial years explicitly and say how.
- Reconcile with published figures and show the check.

?? A sample has 2 online rows with weight 10 each and 3 store rows with weight 30 each. What share of real orders is online?
- [ ] 40%, because 2 of the 5 rows are online
- [x] About 18%, because online is 20 of 110 real orders
- [ ] 50%, because there are two channels
=> Real orders are the sum of weights: online 2 × 10 = 20, store 3 × 30 = 90, total 110. 20 / 110 ≈ 18%. Counting rows gives 40%, which only describes the sample.

?? Which of these should you do before reporting a share of revenue? Select all that apply.
- [x] Weight each row's revenue before summing
- [x] Divide the weighted part by the weighted total
- [ ] Average each store's percentage
- [x] Say whether the share is of orders or of revenue
=> Weight, then divide totals once, and label the base. Averaging per-store percentages lets small stores distort the result.

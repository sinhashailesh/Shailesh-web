---
title: "Sample Essay: How Capital, Policy, and Institutions Shape Growth"
summary: "A draft reference post demonstrating every writing feature available on this site, including images with captions, wide scrolling tables, quotes, footnotes, Mermaid diagrams, and CSV-powered bar and line charts."
type: essay
topic: Business and economy
language: en
publishedAt: "2026-12-22T14:58"
updatedAt: "2026-12-22T16:15"
pinned: true
draft: true
coverImage: ""
coverAlt: ""
---

Every long-run economic transition is really a story about compounding. Small differences in savings rates, infrastructure execution, and policy predictability look modest over a single budget cycle, yet they diverge dramatically over a decade.[^1]

> Clear writing forces clear thinking. When an argument relies on numbers, the numbers and their sources should sit right beside the prose so any reader can verify them.

## An image with a caption

![A quiet university library reading table in morning sunlight with stacked economics journals and an open notebook](/uploads/sample-library.jpg "Sample photograph: bound journals and field notes on a sunlit reading table.")

## A wide table that scrolls on mobile

Below is a sample macroeconomic comparison table designed to test horizontal scrolling on narrow 375px phone screens without breaking the page width:

| Fiscal Year | Real GDP Growth (%) | CPI Inflation (%) | Fiscal Deficit (% of GDP) | Current Account (% of GDP) | Gross Fixed Capital Formation (% of GDP) | Repo Rate (End of Year, %) |
| --- | --- | --- | --- | --- | --- | --- |
| FY20 | 3.9 | 4.8 | 4.6 | -0.9 | 28.6 | 4.40 |
| FY21 | -5.8 | 6.2 | 9.2 | 0.9 | 26.6 | 4.00 |
| FY22 | 9.7 | 5.5 | 6.7 | -1.2 | 28.9 | 4.00 |
| FY23 | 7.0 | 6.7 | 6.4 | -2.0 | 29.2 | 6.50 |
| FY24 | 8.2 | 5.4 | 5.6 | -0.7 | 29.9 | 6.50 |
| FY25 | 6.5 | 4.6 | 4.8 | -0.8 | 30.2 | 6.25 |

## A bar chart made from pasted CSV

Charts are rendered cleanly at build time as crisp vector graphics with zero client-side JavaScript. Both positive and negative values are supported automatically:

```chart
type: bar
title: Sample Annual Real Output Growth (%)
source: Illustrative sample dataset for layout verification
unit: %
---
Year,Growth
FY20,3.9
FY21,-5.8
FY22,9.7
FY23,7.0
FY24,8.2
FY25,6.5
```

## A line chart made from pasted CSV

Multi-series line charts work from the same simple CSV format:

```chart
type: line
title: Sample Inflation vs. Policy Rate Trajectory
source: Illustrative sample dataset for layout verification
unit: %
---
Year,CPI Inflation,Policy Rate
FY20,4.8,4.4
FY21,6.2,4.0
FY22,5.5,4.0
FY23,6.7,6.5
FY24,5.4,6.5
FY25,4.6,6.25
```

## A Mermaid diagram

```mermaid
flowchart LR
  A[Domestic Savings] --> B[Capital Formation]
  B --> C[Productivity Gains]
  D[Policy Stability] --> B
  C --> E[Sustained Real Growth]
```

## Notes on editing

When you are ready to publish a real essay, create a new entry in Pages CMS, keep **Draft** unchecked, and provide the publish date and time in IST. Remember that footnotes work automatically with standard Markdown syntax.[^2]

[^1]: Sample footnote demonstrating clean numbering and back-reference navigation at the bottom of the essay.
[^2]: This entire sample post is marked `draft: true`, so it never appears on the live website, RSS feed, or sitemap.

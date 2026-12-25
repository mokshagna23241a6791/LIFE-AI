# Product discovery and validation

## Decision to make
Which single problem has a reachable user segment, demonstrable gap versus existing solutions, manageable risk, and plausible repeat use or payment? The founder must approve the choice. Initial research is hypothesis generation, not evidence of demand.

## Candidate segments
| Candidate | First user to interview | Small testable workflow | Key dependency / risk |
|---|---|---|---|
| Skill-to-career | Final-year students targeting one role | One realistic assignment and rubric feedback | Valid assessment; credible employer relevance |
| Consumer advocate | People with recent refund/warranty disputes | Organise evidence and prepare one next-step draft | Current retailer rules, privacy, legal boundaries |
| Business brain | One category of local merchant | Explain weekly profit changes from synthetic sales/cost inputs | Data quality, trust, willingness to pay |
| Household economics | Households planning weekly groceries | Budget-aware meal plan from pantry and local prices | Accurate prices, nutrition, low input burden |
| Wardrobe intelligence | Shoppers with recurring style/fit issues | Outfit plan from existing clothes | Capture friction; physical fit uncertainty |

First research wave: choose three reachable segments (career, consumer and small business are suggested because they span different user needs and are relatively accessible; no final choice). Interview around 10 people per segment as a discovery sample, not a statistically representative survey. Seek diverse viewpoints and negative evidence. Do not collect sensitive documents or identifiable interview records without permission. Use anonymous IDs.

## Interview script
Ask for the last real occurrence, what triggered it, how they tried to solve it, tools used (including AI), what failed, time/money spent, frequency, what a successful outcome looks like, and how they would know a better solution worked. Ask for a walkthrough using anonymised or synthetic examples. Avoid leading questions such as “Would you use our revolutionary AI?” For willingness to pay, compare actual existing spending or ask for a small voluntary pilot commitment; hypothetical enthusiasm is weak evidence.

## Competitor baseline
For each shortlisted problem, run the same permitted task with ChatGPT, Claude, Gemini, relevant specialised applications and a manual baseline. Record date, product/plan/version if visible, permissions/tools available, prompt, input, output, elapsed time, follow-up effort, actual outcome and failure classification. Do not claim a missing feature without checking current documentation and testing where possible. Do not upload confidential information to multiple providers. Compare equivalent task conditions; report discrepancies in access.

## Evidence rubric
For each candidate record: frequency (observed vs estimated), consequences, user workaround, competitor coverage, ability to access data legally, engineering complexity, safety severity, distribution path, operating cost, and payment signal. Classify each finding as observed, secondary-source-supported, inferred or unknown. No fabricated market sizes or confidence percentages.

## Selection gate
Choose one candidate if there are recurring documented pain points, a demonstrable baseline weakness, a feasible workflow with appropriate permissions, accessible pilot users, and a measurable outcome. Define exact success and guardrail metrics. If the evidence is weak, refine the segment or discard the idea. Record decision and rejected alternatives in DECISIONS.md. Build only the neutral foundation until this gate is approved.

## Interview log template (repeat per interview)
Interview ID / date / segment / consent scope / most recent problem / existing workaround / time or cost (self-reported) / AI failure mode / desired outcome / repeat frequency / evidence / contradictory observation / follow-up permission. Store anonymised notes in a restricted location; do not put personal contact details in Git.

## Benchmark log template
Case ID / goal / permitted synthetic input / expected success rubric / competitor and settings / result / task completion / elapsed time / critical errors / follow-up effort / estimated cost / source evidence / evaluator / limitations. Freeze the case set before comparison.

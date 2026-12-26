# quote-terms

Turn a quote total into a paste-ready freelance terms block — deposit schedule, validity window, late-fee clause, revision cap — from one command. Zero dependencies, Node 20+, no network, no model, no telemetry.

The point is not formatting. Most freelance quotes lose money on the clauses nobody writes down: a deposit that is not stated as non-refundable, a validity window that never expires, a late fee that is mentioned as "late fees apply" with no number, an open-ended revision promise. This CLI makes those four numbers explicit and consistent with each other.

## Usage

```bash
node quote-terms.mjs --total 4800 --deposit 50 --net 14 --valid 30 --late 1.5 --rev 2 \
  --name "Your Studio" --client "Acme LLC" --project "Billing portal redesign"
```

```markdown
# Quote Terms — Billing portal redesign

Prepared by Your Studio for Acme LLC.

## 1. Fees

| Item | Amount | Due |
| --- | --- | --- |
| Deposit (50% of total) | USD 2,400.00 | On acceptance of this quote |
| Balance | USD 2,400.00 | Net 14 from the final delivery invoice |
| **Total** | **USD 4,800.00** | |

## 2. Validity

This quote is valid for 30 days from the date above. After that date the fees and scope may be re-quoted.

## 3. Late payment

Outstanding amounts past Net 14 accrue simple interest at 1.5% per month on the unpaid balance
(about USD 36.00 per month, USD 1.20 per day on the balance). Work on deliverables may pause while
an invoice is overdue.

## 4. Revisions

2 rounds of revisions within the agreed scope are included. Further rounds are billed at the
same hourly rate and quoted before work starts.

## 5. Deposit

The deposit of USD 2,400.00 is due on acceptance and is non-refundable once the first work session
has started; it is credited against the total above.
```

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `--total <n>` | required | Quote total in `--currency` |
| `--deposit <pct>` | `50` | Percent due on acceptance |
| `--net <days>` | `14` | Days to pay the balance invoice |
| `--valid <days>` | `30` | Days the quote stays open |
| `--late <pct>` | `1.5` | Monthly simple interest on overdue amounts |
| `--rev <n>` | `2` | Revision rounds included |
| `--currency <code>` | `USD` | ISO currency code |
| `--name <text>` | `the Provider` | Provider name in the clauses |
| `--client <text>` | `the Client` | Client name |
| `--project <text>` | `the Project` | Project name |
| `--json` | off | Print the computed numbers instead of Markdown |
| `--example` | off | Run the $4,800 / 50% / Net 14 worked example |
| `--help` | off | Usage text |

Exit code `1` on invalid input, `0` on success.

## The arithmetic it does for you

- `deposit = total × deposit%`, rounded to cents; `balance = total − deposit`
- `late monthly = balance × late%`, `late daily = monthly / 30` — computed on the **unpaid balance**, so the number in the clause matches the number in the fee table
- Validity and Net terms are emitted as explicit day counts, never as "soon" or "upon completion"

## Why a CLI when there is a web version

The web version is for when you want the clauses explained in plain English next to the generated text: <https://www.tivokit.com/tools/freelance-quote-terms-generator> ($5 one-time, no subscription, 14-day refund). This CLI is for when the numbers are already known and you want them in a file, in a script, or in your own quote template.

## Related reading

- [Freelance quote terms template: deposit schedule, validity window, and late-fee clause](https://www.tivokit.com/guides/freelance-quote-terms-template)
- [Freelance proposal pricing formula: hourly rate, buffer, and fixed-fee calculator](https://www.tivokit.com/guides/freelance-proposal-pricing-formula)
- Sibling CLI: [crontab-lint](https://github.com/dev-tivokit/crontab-lint) — lint a whole crontab for the traps that pass syntax checks

## Install

```bash
git clone https://github.com/dev-tivokit/quote-terms.git
node quote-terms/quote-terms.mjs --example
```

No `npm install` step; there are no dependencies.

## License

MIT

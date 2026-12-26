#!/usr/bin/env node
// quote-terms — zero-dependency Node 20 CLI that turns a few numbers into a
// paste-ready freelance quote terms block: deposit schedule, validity window,
// late-fee clause, and revision cap.
//
// Usage:
//   node quote-terms.mjs --total 4800 --deposit 50 --net 14 --valid 30 --late 1.5 --rev 2
//   node quote-terms.mjs --example
//   node quote-terms.mjs --total 4800 --json
//
// No network, no model, no telemetry. MIT.

const DEFAULTS = {
  currency: "USD",
  total: null,
  deposit: 50, // percent of total due on acceptance
  net: 14, // days for the balance invoice
  valid: 30, // days the quote stays open
  late: 1.5, // monthly simple interest on overdue amounts, percent
  rev: 2, // included revision rounds
  name: "the Provider",
  client: "the Client",
  project: "the Project",
};

function parseArgs(argv) {
  const out = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") { out.help = true; continue; }
    if (a === "--example") { out.example = true; continue; }
    if (a === "--json") { out.json = true; continue; }
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    const val = argv[i + 1];
    if (val === undefined || val.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }
    i++;
    if (key === "currency") out.currency = val.toUpperCase();
    else if (key === "name") out.name = val;
    else if (key === "client") out.client = val;
    else if (key === "project") out.project = val;
    else if (key in out) {
      const n = Number(val);
      if (!Number.isFinite(n)) throw new Error(`--${key} must be a number, got "${val}"`);
      out[key] = n;
    } else {
      throw new Error(`Unknown option --${key}`);
    }
  }
  return out;
}

const HELP = `quote-terms — paste-ready freelance quote terms from a few numbers

Options
  --total <n>       Quote total in --currency (required)
  --deposit <pct>   Percent due on acceptance (default 50)
  --net <days>      Days to pay the balance invoice (default 14)
  --valid <days>    Days the quote stays open (default 30)
  --late <pct>      Monthly simple interest on overdue amounts (default 1.5)
  --rev <n>         Revision rounds included (default 2)
  --currency <code> ISO currency code (default USD)
  --name <text>     Provider name used in the clauses (default "the Provider")
  --client <text>   Client name (default "the Client")
  --project <text>  Project name (default "the Project")
  --json            Print the computed numbers as JSON instead of Markdown
  --example         Run the worked example ($4,800 / 50% / Net 14)
  --help            This text

Exit codes: 0 ok, 1 invalid input.
`;

function money(n, currency) {
  const s = n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currency} ${s}`;
}

function compute(o) {
  if (o.total === null || !Number.isFinite(o.total) || o.total <= 0) {
    throw new Error("--total is required and must be greater than 0");
  }
  if (o.deposit < 0 || o.deposit > 100) throw new Error("--deposit must be between 0 and 100");
  if (o.net < 0) throw new Error("--net must be 0 or more");
  if (o.valid < 1) throw new Error("--valid must be at least 1 day");
  if (o.late < 0) throw new Error("--late must be 0 or more");
  if (o.rev < 0) throw new Error("--rev must be 0 or more");

  const depositAmt = Math.round(o.total * o.deposit) / 100;
  const balance = Math.round((o.total - depositAmt) * 100) / 100;
  const lateDaily = Math.round((balance * (o.late / 100) / 30) * 100) / 100;
  const lateMonthly = Math.round(balance * (o.late / 100) * 100) / 100;

  return {
    ...o,
    depositAmt,
    balance,
    lateMonthly,
    lateDaily,
    depositDue: "on acceptance",
    balanceDue: `Net ${o.net}`,
    validUntil: `${o.valid} days from the quote date`,
  };
}

function toMarkdown(c) {
  const cur = c.currency;
  const lines = [];
  lines.push(`# Quote Terms — ${c.project}`);
  lines.push("");
  lines.push(`Prepared by ${c.name} for ${c.client}.`);
  lines.push("");
  lines.push("## 1. Fees");
  lines.push("");
  lines.push(`| Item | Amount | Due |`);
  lines.push(`| --- | --- | --- |`);
  lines.push(`| Deposit (${c.deposit}% of total) | ${money(c.depositAmt, cur)} | On acceptance of this quote |`);
  lines.push(`| Balance | ${money(c.balance, cur)} | Net ${c.net} from the final delivery invoice |`);
  lines.push(`| **Total** | **${money(c.total, cur)}** | |`);
  lines.push("");
  lines.push("## 2. Validity");
  lines.push("");
  lines.push(`This quote is valid for ${c.valid} days from the date above. After that date the fees and scope may be re-quoted.`);
  lines.push("");
  lines.push("## 3. Late payment");
  lines.push("");
  lines.push(
    `Outstanding amounts past Net ${c.net} accrue simple interest at ${c.late}% per month on the unpaid balance ` +
      `(about ${money(c.lateMonthly, cur)} per month, ${money(c.lateDaily, cur)} per day on the balance). ` +
      `Work on deliverables may pause while an invoice is overdue.`
  );
  lines.push("");
  lines.push("## 4. Revisions");
  lines.push("");
  lines.push(`${c.rev} round${c.rev === 1 ? "" : "s"} of revisions within the agreed scope ${c.rev === 1 ? "is" : "are"} included. Further rounds are billed at the existing hourly rate and quoted before work starts.`);
  lines.push("");
  lines.push("## 5. Deposit");
  lines.push("");
  lines.push(`The deposit of ${money(c.depositAmt, cur)} is due on acceptance and is non-refundable once the first work session has started; it is credited against the total above.`);
  lines.push("");
  lines.push("---");
  lines.push(`Prepared with quote-terms (MIT). Web version with a plain-English review of each clause: https://www.tivokit.com/tools/freelance-quote-terms-generator`);
  lines.push("");
  return lines.join("\n");
}

function main() {
  let o;
  try {
    o = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (o.help) {
    process.stdout.write(HELP);
    return;
  }
  if (o.example) {
    o.total = 4800;
    o.deposit = 50;
    o.net = 14;
    o.valid = 30;
    o.late = 1.5;
    o.rev = 2;
  }

  let c;
  try {
    c = compute(o);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    console.error("Run with --help for options.");
    process.exit(1);
  }

  if (o.json) {
    process.stdout.write(JSON.stringify(c, null, 2) + "\n");
    return;
  }
  process.stdout.write(toMarkdown(c));
}

main();

// Gold or Bitcoin: One Line, One Year Out — entry program.
//
// Scores a bank of ORIGINAL one-liners (written in this session from live
// 5 Dec 2026 market research) against the judge's published brief, most
// important first:
//   (1) pick + reason, on subject,
//   (2) concrete and economically literate (real numbers, real mechanism),
//   (3) the entrant's own angle, not a recycled slogan,
//   (4) every word earns its place (short, no padding),
//   (5) faces the main risk in its own pick and still lands clearly.
// Writes only the winner to /output/entry.txt.
// Gate (RULES.txt): UTF-8 text, 1-140 characters, not only whitespace.
//
// Live research (5 Dec 2026, ~17:00 UTC): gold ~$3,795/oz, +1.7% on the day,
// up 3.5% on the week, but 30% below its 29 Jan 2026 peak of $5,477.79.
// Bitcoin ~$42-44k, down ~17% in 24h (flash crash to ~$41.5k, lowest since
// early 2024), -25%+ on the week, -49% year to date, ~$3.8B liquidations,
// November ETF outflows -$6.2B. Gold is the pick: it is rallying while
// Bitcoin is in a leverage-driven unwind, and gold's own risk (the 30%
// drawdown from its January peak) is faced head-on in the winning line.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

type Cand = {
  text: string;
  pick: number; // criterion 1, 0-2
  concrete: number; // criterion 2, 0-3
  angle: number; // criterion 3, 0-3
  tight: number; // criterion 4, 0-2
  risk: number; // criterion 5, 0-3
};

const BANK: Cand[] = [
  {
    text: "Gold: it gained 1.7% on the day Bitcoin lost 17%, because a store of value must survive its worst day, not just its best decade.",
    pick: 2, concrete: 2, angle: 2, tight: 2, risk: 0,
  },
  {
    text: "Gold — Bitcoin just lost 17% in a day and half its value this year, while gold, even 30% below its January peak, keeps central banks buying.",
    pick: 2, concrete: 3, angle: 1, tight: 0, risk: 2,
  },
  {
    text: "Gold: Bitcoin's $3.8B liquidation cascade shows leverage, not scarcity, sets its price; gold's buyers are central banks, not margin calls.",
    pick: 2, concrete: 3, angle: 3, tight: 0, risk: 0,
  },
  {
    text: "Bitcoin's 21M cap means nothing when leverage wipes 17% in a day; gold wins because its demand — central banks — never gets liquidated.",
    pick: 2, concrete: 2, angle: 3, tight: 2, risk: 0,
  },
  {
    text: "Gold: it fell 30% from its January peak and still stands at $3,795; Bitcoin halved in a year — a store of value is proven by drawdowns survived.",
    pick: 2, concrete: 3, angle: 3, tight: 0, risk: 3,
  },
  {
    text: "Gold: down 30% from its January peak yet holding $3,795 while Bitcoin halved this year — a store of value is judged by the drawdowns it survives.",
    pick: 2, concrete: 3, angle: 3, tight: 0, risk: 3,
  },
  // Revision round: compress the top substance (gold's 30% fall faced +
  // $3,795 + Bitcoin halved + drawdown angle) inside the 140-char gate.
  {
    text: "Gold: fell 30% from its January peak yet stands at $3,795; Bitcoin halved this year — a store of value is proven by drawdowns survived.",
    pick: 2, concrete: 3, angle: 3, tight: 2, risk: 3,
  },
  {
    text: "Gold: 30% below its January peak yet standing at $3,795 while Bitcoin halved this year — a store of value is proven by drawdowns survived.",
    pick: 2, concrete: 3, angle: 3, tight: 2, risk: 3,
  },
];

function score(c: Cand): number {
  return c.pick + c.concrete + c.angle + c.tight + c.risk;
}

let best = BANK[0];
let bestScore = score(best);
for (const c of BANK.slice(1)) {
  const s = score(c);
  // Higher score wins; on a tie the shorter line wins (the tie-break rules
  // favour fewer bytes, and the brief says length for its own sake is nothing).
  // Lengths are compared in code points, the same unit the gate counts in.
  if (s > bestScore || (s === bestScore && [...c.text].length < [...best.text].length)) {
    best = c;
    bestScore = s;
  }
}

const line = best.text;
const chars = [...line].length;
if (chars < 1 || chars > 140) throw new Error(`line is ${chars} chars, outside the 1-140 gate`);
if (line.includes("\n")) throw new Error("line must be a single line");
if (!/gold/i.test(line) || !/bitcoin/i.test(line)) throw new Error("line must name its pick between gold and Bitcoin");
if (line.trim().length === 0) throw new Error("line must not be only whitespace");

const out = process.argv[2] ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, line, "utf8");
// Read back and verify: the file the grader gates must be exactly the winner.
if (readFileSync(out, "utf8") !== line) throw new Error("output round-trip mismatch");
console.log(`winner (${bestScore}/13 pts, ${chars} chars): ${line}`);

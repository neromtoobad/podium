// Podium's scoring: every number the templates print comes from here, worked out from the raw judge scores.
import { createHash } from "node:crypto";

export type Criterion = { id: string; label: string; weight: number };
export type Judge = { id: string; name: string; role: string };
export type Entry = { id: string; project: string; team: string; members: string[]; contact: string; submittedAt: string };
export type Prize = { place: number; title: string; amount: number };
export type ResultsFile = {
  event: { name: string; organizer: string; dates: string; announcedOn: string; resultsUrl: string; contact: string; currency: string };
  criteria: Criterion[];
  tiebreak: string[];
  prizes: Prize[];
  judges: Judge[];
  entries: Entry[];
  scores: Record<string, Record<string, number[]>>;
  notes: Record<string, Record<string, string>>;
};

export type CriterionResult = {
  criterion: Criterion;
  mean: number; // 0–10, mean of the judges
  byJudge: number[]; // in judges order
  split: boolean; // judges 4+ points apart
  fieldMedian: number; // median of every entry's mean on this criterion
  rankOnCriterion: number; // 1 = best in the field on this criterion
};
export type Ranked = {
  entry: Entry;
  rank: number;
  total: number; // 0–100, weighted
  criteria: CriterionResult[];
  prize?: Prize;
  tieNote?: string; // why it is above an entry with the same total
  notes: { judge: Judge; text: string }[];
  strongest: CriterionResult;
  weakest: CriterionResult;
  code: string; // verification code printed on certificates
  /** What it would have taken to pass the entry above: the fewest extra judge marks on each criterion that would do it. */
  moveUp?: { above: string; place: number; gap: number; options: { criterion: Criterion; marks: number; headroom: number }[] };
  /** For first place: the margin over second. */
  margin?: number;
};
export type Results = { file: ResultsFile; ranked: Ranked[]; digest: string; fieldSize: number };

const round1 = (n: number) => Math.round(n * 10) / 10;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Refuses a results file that can't be added up honestly, naming what's wrong. */
export function check(file: ResultsFile): string[] {
  const errors: string[] = [];
  const w = file.criteria.reduce((a, c) => a + c.weight, 0);
  if (Math.abs(w - 1) > 1e-9) errors.push(`Criteria weights add up to ${w}, not 1.`);
  const ids = new Set(file.criteria.map((c) => c.id));
  for (const t of file.tiebreak) if (!ids.has(t)) errors.push(`Tiebreak "${t}" is not a criterion.`);
  if (file.prizes.length > file.entries.length) errors.push(`${file.prizes.length} prizes for ${file.entries.length} entries.`);
  for (const e of file.entries) {
    const s = file.scores[e.id];
    if (!s) { errors.push(`${e.id} ${e.project}: no scores at all.`); continue; }
    for (const j of file.judges) {
      const row = s[j.id];
      if (!row) errors.push(`${e.id} ${e.project}: ${j.name} has not scored it.`);
      else if (row.length !== file.criteria.length) errors.push(`${e.id} ${e.project}: ${j.name} gave ${row.length} scores for ${file.criteria.length} criteria.`);
      else row.forEach((v, i) => { if (!Number.isInteger(v) || v < 1 || v > 10) errors.push(`${e.id} ${e.project}: ${j.name}'s ${file.criteria[i].label} score ${v} is not a whole number from 1 to 10.`); });
    }
    for (const k of Object.keys(s)) if (!file.judges.some((j) => j.id === k)) errors.push(`${e.id}: scores from unknown judge "${k}".`);
  }
  for (const k of Object.keys(file.scores)) if (!file.entries.some((e) => e.id === k)) errors.push(`Scores for unknown entry "${k}".`);
  return errors;
}

export function score(file: ResultsFile): Results {
  const errors = check(file);
  if (errors.length) throw new Error("The results file can't be added up:\n- " + errors.join("\n- "));

  const digest = createHash("sha256").update(JSON.stringify(file)).digest("hex");
  const means = new Map<string, number[]>();
  for (const e of file.entries)
    means.set(e.id, file.criteria.map((_, i) => file.judges.reduce((a, j) => a + file.scores[e.id][j.id][i], 0) / file.judges.length));
  const fieldMedians = file.criteria.map((_, i) => median(file.entries.map((e) => means.get(e.id)![i])));

  const rows = file.entries.map((entry) => {
    const m = means.get(entry.id)!;
    const total = round1(file.criteria.reduce((a, c, i) => a + c.weight * m[i] * 10, 0));
    const criteria: CriterionResult[] = file.criteria.map((criterion, i) => {
      const byJudge = file.judges.map((j) => file.scores[entry.id][j.id][i]);
      return {
        criterion, mean: round1(m[i]), byJudge,
        split: Math.max(...byJudge) - Math.min(...byJudge) >= 4,
        fieldMedian: round1(fieldMedians[i]),
        rankOnCriterion: 1 + file.entries.filter((o) => means.get(o.id)![i] > m[i]).length,
      };
    });
    return { entry, total, criteria, m };
  });

  const ti = file.tiebreak.map((id) => file.criteria.findIndex((c) => c.id === id));
  rows.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    for (const i of ti) if (b.m[i] !== a.m[i]) return b.m[i] - a.m[i];
    return a.entry.submittedAt.localeCompare(b.entry.submittedAt);
  });

  const ranked: Ranked[] = rows.map((r, idx) => {
    const below = rows[idx + 1];
    let tieNote: string | undefined;
    if (below && below.total === r.total) {
      const i = ti.find((i) => r.m[i] !== below.m[i]);
      tieNote = i !== undefined
        ? `Tied with ${below.entry.project} on ${r.total.toFixed(1)}; placed above it on ${file.criteria[i].label} (${round1(r.m[i]).toFixed(1)} to ${round1(below.m[i]).toFixed(1)}).`
        : `Tied with ${below.entry.project} on every tiebreak; placed above it for submitting first.`;
    }
    const sorted = [...r.criteria].sort((a, b) => b.mean - a.mean);
    return {
      entry: r.entry, rank: idx + 1, total: r.total, criteria: r.criteria,
      prize: file.prizes.find((p) => p.place === idx + 1), tieNote,
      notes: file.judges.flatMap((judge) => (file.notes[r.entry.id]?.[judge.id] ? [{ judge, text: file.notes[r.entry.id][judge.id] }] : [])),
      strongest: sorted[0], weakest: sorted[sorted.length - 1],
      code: `${digest.slice(0, 8)}-${r.entry.id}`.toUpperCase(),
    };
  });
  // What it would have taken: add k marks (spread over any judges, none past 10) to one criterion, re-add the total
  // exactly as above, and find the smallest k that puts it strictly above the next entry up.
  for (const r of ranked) {
    const idx = r.rank - 1;
    if (idx === 0) { r.margin = round1(r.total - (ranked[1]?.total ?? r.total)); continue; }
    const above = ranked[idx - 1];
    const sums = file.criteria.map((_, i) => file.judges.reduce((a, j) => a + file.scores[r.entry.id][j.id][i], 0));
    const options = file.criteria.flatMap((criterion, i) => {
      const headroom = file.judges.length * 10 - sums[i];
      for (let k = 1; k <= headroom; k++) {
        const t = round1(file.criteria.reduce((a, c, ci) => a + c.weight * ((sums[ci] + (ci === i ? k : 0)) / file.judges.length) * 10, 0));
        if (t > above.total) return [{ criterion, marks: k, headroom }];
      }
      return [];
    }).sort((a, b) => a.marks - b.marks);
    r.moveUp = { above: above.entry.project, place: above.rank, gap: round1(above.total - r.total), options };
  }
  return { file, ranked, digest, fieldSize: file.entries.length };
}

export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
export const money = (n: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

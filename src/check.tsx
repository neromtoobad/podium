// npm run check [file]: says whether a results file can be added up, and what's wrong if not.
// With no file it also shows the checks catching a broken copy of the sample.
import { readFile } from "node:fs/promises";
import { check, type ResultsFile } from "./score";

const path = process.argv[2] ?? "data/results.json";
const file = JSON.parse(await readFile(path, "utf8")) as ResultsFile;
const errors = check(file);
console.log(errors.length ? `${path} can't be added up:\n- ${errors.join("\n- ")}` : `${path}: every judge scored every entry on every criterion, weights add up to 1. Ready to build.`);
if (errors.length) process.exitCode = 1;

if (!process.argv[2]) {
  const broken: ResultsFile = structuredClone(file);
  delete broken.scores.E03.tr;
  broken.scores.E05.pa[2] = 11;
  broken.criteria[0].weight = 0.3;
  console.log(`\nThe same file with a missing judge, an 11 and a wrong weight:\n- ${check(broken).join("\n- ")}`);
}

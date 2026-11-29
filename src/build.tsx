// One results file in, every output out: npm run build
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { ElementsError, formatDiagnostics, render, validate, outline } from "@hyper-elements/react";
import { renderPdf } from "@hyper-elements/react/pdf";
import { renderImage } from "@hyper-elements/react/image";
import { emailClients } from "@hyper-elements/email-clients";
import { score, type ResultsFile } from "./score";
import Announcement from "./templates/Announcement";
import Scorecard from "./templates/Scorecard";
import ResultsPage from "./templates/ResultsPage";
import Certificate from "./templates/Certificate";
import ShareCard from "./templates/ShareCard";

const input = process.argv[2] ?? "data/results.json";
const out = process.argv[3] ?? "out";
const results = score(JSON.parse(await readFile(input, "utf8")) as ResultsFile);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const font = async (file: string, family: string, weight = 400, style: "normal" | "italic" = "normal") =>
  ({ family, src: await readFile(new URL(`../fonts/${file}`, import.meta.url)), weight, style });
const fonts = [
  await font("InstrumentSerif-Regular.ttf", "Instrument Serif"),
  await font("InstrumentSerif-Italic.ttf", "Instrument Serif", 400, "italic"),
  await font("IBMPlexMono-Regular.ttf", "IBM Plex Mono"),
  await font("IBMPlexMono-SemiBold.ttf", "IBM Plex Mono", 600),
];
const plugins = [await emailClients()];
let warnings = 0;

async function email(name: string, el: React.ReactElement) {
  const report = validate(el, { plugins });
  const bad = report.diagnostics.filter((d) => d.severity !== "info");
  warnings += bad.length;
  if (bad.length) console.log(`${name}\n${formatDiagnostics(bad)}`);
  const { html, text } = await render(el);
  await writeFile(`${out}/${name}.html`, html);
  await writeFile(`${out}/${name}.txt`, text);
}

try {
  await mkdir(`${out}/scorecards`, { recursive: true });
  await mkdir(`${out}/certificates`, { recursive: true });
  await mkdir(`${out}/cards`, { recursive: true });

  await email("winners-email", <Announcement results={results} />);
  for (const r of results.ranked) await email(`scorecards/${r.entry.id}-${slug(r.entry.project)}`, <Scorecard results={results} entry={r} />);

  const page = <ResultsPage results={results} />;
  await writeFile(`${out}/results.html`, (await render(page)).html);
  await writeFile(`${out}/winners-email.outline.txt`, outline(<Announcement results={results} />));

  for (const r of results.ranked.filter((r) => r.prize)) {
    const name = `${r.rank}-${slug(r.entry.project)}`;
    const { pdf } = await renderPdf(<Certificate results={results} entry={r} />, { fonts });
    await writeFile(`${out}/certificates/${name}.pdf`, pdf);
    const { image } = await renderImage(<ShareCard results={results} entry={r} />, { fonts, scale: 1 });
    await writeFile(`${out}/cards/${name}.png`, image);
  }
  console.log(`Built ${results.ranked.length} scorecards, ${results.ranked.filter((r) => r.prize).length} certificates and cards, the winners email and the results page in ${out}/ (${warnings} warnings).`);
} catch (e) {
  if (!(e instanceof ElementsError)) throw e;
  console.error(formatDiagnostics(e.diagnostics));
  process.exitCode = 1;
}

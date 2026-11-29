# Podium

**One contest results file in. The winners email, a scorecard for every entrant, the results page, PDF certificates and share cards out.**

A [Hyper Elements](https://github.com/hyper-elements/hyper-elements) template for anyone who runs a hackathon, a design contest, a pitch night or a science fair, and has to announce who won.

![The winners email, a scorecard, the results page, a certificate and a share card](shots/overview.png)

## The problem

After judging, organisers write the same five things by hand: an announcement, a page with the standings, certificates, social cards for the winners, and (if they're good) feedback for everyone else. They copy numbers between them, round them differently and get a tie wrong. Most entrants never hear their scores at all.

Podium takes the judges' **raw marks** and works everything out once. Then the same numbers print everywhere:

| Output | Hyper Elements root | File |
| --- | --- | --- |
| Winners email, to everyone | `<Email>` → `render()` | `out/winners-email.html` + `.txt` |
| A scorecard email for **every** entrant, winners or not | `<Email>` → `render()` | `out/scorecards/E06-fixit-ledger.html` + `.txt` |
| Public results page with the maths | `<Page>` → `render()` | `out/results.html` |
| A certificate for each prize winner | `<Document>` → `renderPdf()` | `out/certificates/1-tidewatch.pdf` |
| A share card for each prize winner | `<Canvas>` → `renderImage()` | `out/cards/1-tidewatch.png` |
| Send list: who gets which email, with its subject line | (from the same results) | `out/send-list.csv` |
| Each email as classic Outlook, Outlook.com, Gmail and Apple Mail (phone, dark) draw it | `renderInEmailClients()` | `out/previews/*.html` |

Live results page from the sample file: **https://neromtoobad.github.io/podium/results.html**

## Screens

| Winners email | Scorecard (6th of 8) |
| --- | --- |
| ![Winners email](shots/winners-email.png) | ![Scorecard email](shots/scorecard.png) |

**The scorecard in classic Outlook, Gmail and Apple Mail on a phone**, from `renderInEmailClients()`. Each preview lists what that client removed: Outlook drops only `border-radius`. The bars and the dark block survive because they're table cells.

![The scorecard in classic Outlook, Gmail and Apple Mail on an iPhone](shots/clients.png)

**Results page**

![Results page](shots/results-page.png)

**Certificate (A4 landscape PDF)** and **share card (1200×630 PNG)**

![Certificate](shots/certificate.png)
![Share card](shots/card.png)

## What makes it honest

- **Nothing is typed twice.** Each criterion is the mean of the judges' whole-number marks. The total is those means times the weights, times 10, rounded once at the end (`src/score.ts`).
- **Ties are settled by the published rule, and it says so.** In the sample, Partsbin and Quietroom both score 76.0. Partsbin takes second on the first tiebreak, Practical value, 9.0 to 6.3. The email, the page and both scorecards print that sentence. They don't hide the tie.
- **Every entrant learns something.** The scorecard shows each judge's mark on each criterion, the field median, where the entry ranked on that criterion, the judges' notes, its strongest and weakest criterion, and how far it was from the place above.
- **Losing tells you what to fix.** Every scorecard below first place works out *what it would have taken*: the fewest extra judge marks, on each criterion, that would have passed the entry above. It doesn't use a formula for this. It re-adds the total with the extra marks, exactly as the real total was added. Fixit Ledger, 0.2 behind Greenline, learns that one more mark on Originality, Design quality or Practical value would have made it 5th. Loanword, 7.3 points behind 3rd, learns it would take 9 more marks on Originality, nearly all the 10 left below the maximum. If no single criterion could close a gap, the scorecard says so. First place gets its winning margin instead.
- **Disagreement is shown.** When judges are 4 or more points apart on a mark, the scorecard and the page say so.
- **Certificates can be checked.** Each carries a code made from the SHA-256 of the results file plus the entry ID. The results page prints the full fingerprint, so if anyone edits the file, every code changes.
- **A broken file is refused.** It won't build with a missing judge, a score outside 1–10, weights that don't add to 1, or more prizes than entries. `npm run check` names each problem:

```text
The same file with a missing judge, an 11 and a wrong weight:
- Criteria weights add up to 1.05, not 1.
- E03 Quietroom: Tomás Reyes has not scored it.
- E05 Commute Poems: Priya Anand's Practical value score 11 is not a whole number from 1 to 10.
```

## How Hyper Elements is used

- **All four roots from one theme.** `src/theme.ts` is one `defineTheme()` (paper, ink, gold/silver/bronze, Instrument Serif headings, IBM Plex Mono numbers, `card` and `label` named styles). `Email`, `Page`, `Document` and `Canvas` all use it, so the email, page, PDF and PNG look like one brand.
- **Email-safe data viz.** Scorecard bars are two `TableCell`s sized from the score (`src/templates/parts.tsx`), so classic Outlook draws them too. On the results page, where `Svg` is allowed, the podium is drawn with `Svg` + `Rect`.
- **The email-client checks in the build.** Every email goes through `validate(el, { plugins: [await emailClients()] })` from `@hyper-elements/email-clients` before `render()`. The build prints any warning; the current build has 0.
- **Plain text for free.** `render()` returns `text`, so every email ships with its `.txt` version for the email provider.
- **PDF and PNG with real fonts.** `renderPdf()` and `renderImage()` get the TTF files in `fonts/` (both under the SIL Open Font License). The `Page` and `Email` load the same faces from jsDelivr through the `fonts` prop, with system fallbacks.
- **`fit` on the share card.** The project name uses `Heading fit={{ sizes: [150, 128, 110, 92], maxLines: 1 }}`, so a long name steps down a size and never runs off the card.
- **`outline()`** writes `out/winners-email.outline.txt`: the layout as text, for a quick review or an agent.

## Run it

Node 20+.

```bash
npm install
npm run check      # is the results file complete? (also shows the checks catching a broken copy)
npm run build      # writes everything to out/
```

Use your own contest:

```bash
npm run check -- path/to/your-results.json
npx tsx src/build.tsx path/to/your-results.json out-yours
```

### The results file

`data/results.json` describes a fictional event, "Northwind Build Weekend 2026". The people, teams and email addresses are made up.

```jsonc
{
  "event":    { "name", "organizer", "dates", "announcedOn", "resultsUrl", "contact", "currency" },
  "criteria": [{ "id": "originality", "label": "Originality", "weight": 0.25 }, …],   // weights add up to 1
  "tiebreak": ["value", "originality"],                                                // criterion ids, in order
  "prizes":   [{ "place": 1, "title": "First place", "amount": 1000 }, …],
  "judges":   [{ "id": "ml", "name": "Mara Lindqvist", "role": "Design lead" }, …],
  "entries":  [{ "id": "E01", "project", "team", "members": [], "contact", "submittedAt" }, …],
  "scores":   { "E01": { "ml": [8, 9, 8, 7, 8], … } },   // per entry, per judge, one 1–10 mark per criterion, in criteria order
  "notes":    { "E01": { "ml": "The tide chart reads at a glance." } }
}
```

## Files

```
src/score.ts                    checks the file, works out means, totals, ranks, ties, medians, codes
src/theme.ts                    the one theme every output uses
src/templates/Announcement.tsx  <Email>    winners email
src/templates/Scorecard.tsx     <Email>    per-entrant scorecard
src/templates/ResultsPage.tsx   <Page>     public results
src/templates/Certificate.tsx   <Document> PDF certificate
src/templates/ShareCard.tsx     <Canvas>   PNG share card
src/build.tsx                   renders all of it into out/
src/check.tsx                   checks a results file without building
```

Built for the Hyper Elements Template Challenge, November 2026. MIT licence. Fonts: Instrument Serif and IBM Plex Mono, SIL Open Font License (`fonts/OFL-*.txt`).

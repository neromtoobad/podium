### Which challenge are you entering?

Hyper Elements Template Challenge (November 2026)

### Project name

Podium: one contest results file in; the winners email, a scorecard for every entrant, the results page, PDF certificates and share cards out

### Project description

After judging, organisers hand-write five things: an announcement, a standings page, certificates, social cards for the winners and (if they're good) feedback for everyone else. Numbers get copied between them, rounded differently, and ties get fudged. Most entrants never see their scores.

Podium takes the judges' raw marks (one JSON file) and works everything out once. Each criterion is the mean of the judges' marks; the total is the means times the published weights, rounded once at the end. Then the same numbers print everywhere:

- **Winners email** (Email) to everyone, with the podium, the rest of the field and the method
- **A scorecard email for every entrant**, not just winners: each judge's mark on each criterion, the field median, the entry's rank on that criterion, the judges' notes, its strongest and weakest criterion, and the gap to the place above
- **Results page** (Page) with a podium drawn in Svg, the full table and how a total is made
- **Certificate** (Document → PDF) for each prize winner, signed by the judges
- **Share card** (Canvas → PNG) for each prize winner

What makes it honest: ties are settled by the published tiebreak and the outputs say so (in the sample, two entries tie on 76.0 and second place goes on Practical value, 9.0 to 6.3). When judges are 4+ points apart on a mark, the outputs flag it. Every certificate carries a code from the SHA-256 of the results file, so an edited file changes every code. A file with a missing judge, a mark outside 1–10 or weights that don't add to 1 is refused, with each problem named (`npm run check`).

![Podium outputs](https://raw.githubusercontent.com/neromtoobad/podium/main/shots/overview.png)

### Public GitHub repository URL

https://github.com/neromtoobad/podium

### How did you use Hyper Elements?

- **All four roots from one `defineTheme()`**: Email, Page, Document and Canvas share one theme (paper and ink, gold/silver/bronze, Instrument Serif and IBM Plex Mono, `card` and `label` named styles), so the email, page, PDF and PNG read as one brand.
- **Email-safe charts**: scorecard bars are two `TableCell`s sized from the score, so classic Outlook draws them. On the Page, where it's allowed, the podium is `Svg` + `Rect`.
- **`@hyper-elements/email-clients` in the build**: every email goes through `validate(el, { plugins: [await emailClients()] })` before `render()`. The build prints any warning; the current build has 0.
- **`render()`'s `text`** ships a plain-text version of every email.
- **`renderPdf()` and `renderImage()`** get the OFL font files; the Page and Email load the same faces through the `fonts` prop, with fallbacks.
- **`Heading fit`** on the share card steps a long project name down a size so it never runs off the card.
- **`outline()`** writes the winners email's layout as text, for review or an agent.

Run it: `npm install && npm run build` writes 8 scorecards, 3 certificates, 3 cards, the winners email and the results page to `out/`.

### Live preview URL (optional)

https://neromtoobad.github.io/podium/results.html

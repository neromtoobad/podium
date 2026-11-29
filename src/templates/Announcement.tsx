// The winners email: one send to everyone who entered and everyone who watched.
import { Button, Column, Divider, Email, Heading, Row, Section, Span, Table, TableCell, TableRow, Text, token } from "@hyper-elements/react";
import { money, ordinal, type Results } from "../score";
import { ink, medal, mono, podium, webFonts } from "../theme";
import { Label } from "./parts";

export default function Announcement({ results }: { results: Results }) {
  const { file, ranked } = results;
  const winners = ranked.filter((r) => r.prize);
  const rest = ranked.filter((r) => !r.prize);
  const pot = file.prizes.reduce((a, p) => a + p.amount, 0);
  return (
    <Email theme={podium} width={600} fonts={webFonts} title={`${file.event.name}: results`}
      previewText={`${winners[0].entry.project} takes first place out of ${results.fieldSize} entries. Every team's scorecard is on its way.`}>
      <Section style={{ padding: [36, 32, 8] }}>
        <Label>{file.event.organizer} · results · {file.event.announcedOn}</Label>
        <Heading level={1}>The {file.event.name} results are in.</Heading>
        <Text style={{ color: token("colors.muted") }}>
          {results.fieldSize} entries, {file.judges.length} judges, {file.criteria.length} criteria and {money(pot, file.event.currency)} in prizes.
          Every score below is the judges' raw marks added up with the published weights. Nothing was rounded until the end.
        </Text>
      </Section>

      <Section style={{ padding: [16, 32], gap: 12 }}>
        {winners.map((w) => (
          <Row key={w.entry.id} style={{ backgroundColor: token("colors.card"), border: { top: `1px solid ${ink.rule}`, right: `1px solid ${ink.rule}`, bottom: `1px solid ${ink.rule}`, left: `6px solid ${medal(w.rank)}` }, gap: 0 }}>
            <Column style={{ width: 8, backgroundColor: medal(w.rank) }}><Text style={{ fontSize: 1 }}>{" "}</Text></Column>
            <Column style={{ padding: [18, 20], gap: 4 }}>
              <Text style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: medal(w.rank) }}>
                {w.prize!.title} · {money(w.prize!.amount, file.event.currency)}
              </Text>
              <Heading level={2}>{w.entry.project}</Heading>
              <Text style={{ color: token("colors.muted"), fontSize: 14 }}>{w.entry.team}: {w.entry.members.join(", ")}</Text>
              {w.tieNote ? <Text style={{ fontSize: 13, fontStyle: "italic" }}>{w.tieNote}</Text> : null}
            </Column>
            <Column style={{ width: 110, padding: [18, 20], alignItems: "end" }}>
              <Text style={{ fontFamily: mono, fontSize: 26, fontWeight: 600, textAlign: "right" }}>{w.total.toFixed(1)}</Text>
              <Text style={{ fontFamily: mono, fontSize: 11, color: token("colors.muted"), textAlign: "right" }}>of 100</Text>
            </Column>
          </Row>
        ))}
      </Section>

      <Section style={{ padding: [16, 32], gap: 12 }}>
        <Label>The rest of the field</Label>
        <Table style={{ cellPadding: [8, 0], rowBorder: { width: 1, style: "solid", color: token("colors.border") } }}>
          {rest.map((r) => (
            <TableRow key={r.entry.id}>
              <TableCell style={{ width: 48, fontFamily: mono, color: token("colors.muted") }}>{ordinal(r.rank)}</TableCell>
              <TableCell><Span style={{ fontWeight: 700 }}>{r.entry.project}</Span> <Span style={{ color: ink.muted }}>· {r.entry.team}</Span></TableCell>
              <TableCell style={{ width: 64, fontFamily: mono, textAlign: "right" }}>{r.total.toFixed(1)}</TableCell>
            </TableRow>
          ))}
        </Table>
      </Section>

      <Section style={{ padding: [16, 32, 8], gap: 16 }}>
        <Column style={{ apply: ["card"], gap: 10 }}>
          <Heading level={3}>Every team gets its scorecard</Heading>
          <Text>
            Each entrant gets a separate email with its own marks: every judge's score on every criterion, where it stood against the field,
            and what the judges wrote. You don't have to win to learn what to fix.
          </Text>
        </Column>
        <Button href={file.event.resultsUrl}>See the full results and the maths</Button>
      </Section>

      <Section style={{ padding: [16, 32, 36], gap: 8 }}>
        <Divider />
        <Text style={{ fontSize: 12, color: token("colors.muted") }}>
          Judged by {file.judges.map((j) => j.name).join(", ")}. Weights: {file.criteria.map((c) => `${c.label} ${Math.round(c.weight * 100)}%`).join(", ")}.
          Ties are broken on {file.tiebreak.map((t) => file.criteria.find((c) => c.id === t)!.label).join(", then ")}, then by who submitted first.
          Results file fingerprint <Span style={{ fontFamily: mono }}>{results.digest.slice(0, 16)}</Span>. Questions: {file.event.contact}.
        </Text>
      </Section>
    </Email>
  );
}

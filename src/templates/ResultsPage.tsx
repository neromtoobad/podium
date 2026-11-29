// The public results page: the podium, the full table and the maths, so anyone can check it.
import { Column, Divider, Grid, Heading, List, ListItem, Page, Rect, Row, Section, Span, Svg, Table, TableCell, TableRow, Text, token } from "@hyper-elements/react";
import { money, ordinal, type Results } from "../score";
import { ink, medal, mono, podium, serif, webFonts } from "../theme";
import { Label } from "./parts";

export default function ResultsPage({ results }: { results: Results }) {
  const { file, ranked } = results;
  const top = ranked.slice(0, 3);
  const order = [top[1], top[0], top[2]].filter(Boolean); // silver, gold, bronze, as a podium stands
  const heights: Record<number, number> = { 1: 150, 2: 110, 3: 80 };
  return (
    <Page theme={podium} width={1040} fonts={webFonts} title={`${file.event.name}: results`}
      description={`Final results of ${file.event.name}: ${results.fieldSize} entries scored by ${file.judges.length} judges.`}>
      <Section style={{ padding: [56, 32, 24], gap: 12 }}>
        <Label>{file.event.organizer} · {file.event.dates} · announced {file.event.announcedOn}</Label>
        <Heading level={1} style={{ fontSize: 64, mobile: { fontSize: 40 } }}>{file.event.name}<LineBreakish />results</Heading>
        <Text style={{ color: token("colors.muted"), maxWidth: 640 }}>
          {results.fieldSize} entries. {file.judges.length} judges. Every total on this page is the judges' raw marks added up with the weights
          below, and the same file printed every certificate and sent every scorecard.
        </Text>
      </Section>

      <Section style={{ padding: [16, 32] }}>
        <Row style={{ gap: 16, alignItems: "end" }}>
          {order.map((w) => (
            <Column key={w.entry.id} style={{ gap: 10 }}>
              <Text style={{ fontFamily: mono, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: medal(w.rank) }}>
                {w.prize?.title ?? ordinal(w.rank)}{w.prize ? ` · ${money(w.prize.amount, file.event.currency)}` : ""}
              </Text>
              <Heading level={2} style={{ fontSize: 34 }}>{w.entry.project}</Heading>
              <Text style={{ color: token("colors.muted"), fontSize: 14 }}>{w.entry.team} · {w.entry.members.join(", ")}</Text>
              <Text style={{ fontFamily: mono, fontSize: 28, fontWeight: 600 }}>{w.total.toFixed(1)}<Span style={{ fontSize: 13, color: ink.muted }}> / 100</Span></Text>
              {w.tieNote ? <Text style={{ fontSize: 13, fontStyle: "italic" }}>{w.tieNote}</Text> : null}
              <Svg width={300} height={heights[w.rank]} viewBox={`0 0 300 ${heights[w.rank]}`} title={`${w.entry.project}, ${w.total.toFixed(1)} of 100`}>
                <Rect x={0} y={0} width={300} height={heights[w.rank]} style={{ fill: medal(w.rank) }} />
                <Rect x={0} y={0} width={300} height={6} style={{ fill: ink.ink, opacity: 0.15 }} />
              </Svg>
            </Column>
          ))}
        </Row>
      </Section>

      <Section style={{ padding: [32, 32], gap: 14 }}>
        <Label>Full results · criterion means out of 10</Label>
        <Table style={{ cellPadding: [10, 8], rowBorder: { width: 1, style: "solid", color: token("colors.border") } }}>
          <TableRow header>
            <TableCell style={{ width: 56 }}>Place</TableCell>
            <TableCell style={{ width: 230 }}>Entry</TableCell>
            {file.criteria.map((c) => (
              <TableCell key={c.id} style={{ textAlign: "right", fontFamily: mono, fontSize: 12 }}>{c.label} <Span style={{ color: ink.muted }}>{Math.round(c.weight * 100)}%</Span></TableCell>
            ))}
            <TableCell style={{ textAlign: "right" }}>Total</TableCell>
          </TableRow>
          {ranked.map((r) => (
            <TableRow key={r.entry.id} style={{ backgroundColor: r.prize ? ink.card : undefined }}>
              <TableCell style={{ fontFamily: mono, color: r.prize ? medal(r.rank) : ink.muted, fontWeight: 600 }}>{ordinal(r.rank)}</TableCell>
              <TableCell><Span style={{ fontWeight: 700 }}>{r.entry.project}</Span><Span style={{ color: ink.muted }}> · {r.entry.team}</Span></TableCell>
              {r.criteria.map((c) => (
                <TableCell key={c.criterion.id} style={{ textAlign: "right", fontFamily: mono, fontWeight: c.rankOnCriterion === 1 ? 600 : 400, color: c.rankOnCriterion === 1 ? ink.gold : ink.ink }}>
                  {c.mean.toFixed(1)}{c.split ? "*" : ""}
                </TableCell>
              ))}
              <TableCell style={{ textAlign: "right", fontFamily: mono, fontWeight: 600 }}>{r.total.toFixed(1)}</TableCell>
            </TableRow>
          ))}
        </Table>
        <Text style={{ fontSize: 13, color: token("colors.muted") }}>Gold marks the best mean on each criterion. * Judges were 4 or more points apart on that mark.</Text>
      </Section>

      <Section style={{ padding: [32, 32, 64], gap: 20, backgroundColor: ink.wash }}>
        <Grid columns={3} style={{ gap: 24 }}>
          <Column style={{ gap: 10 }}>
            <Heading level={3}>How a total is made</Heading>
            <List type="number">
              <ListItem>Each judge marks every entry 1 to 10 on every criterion.</ListItem>
              <ListItem>A criterion's score is the mean of the judges' marks.</ListItem>
              <ListItem>The total is each mean times its weight, times 10, rounded once at the end.</ListItem>
              <ListItem>Ties go to {file.tiebreak.map((t) => file.criteria.find((c) => c.id === t)!.label).join(", then ")}, then to whoever submitted first.</ListItem>
            </List>
          </Column>
          <Column style={{ gap: 10 }}>
            <Heading level={3}>The judges</Heading>
            {file.judges.map((j) => (
              <Text key={j.id}><Span style={{ fontWeight: 700 }}>{j.name}</Span><Span style={{ color: ink.muted }}> · {j.role}</Span></Text>
            ))}
          </Column>
          <Column style={{ gap: 10 }}>
            <Heading level={3}>Check a certificate</Heading>
            <Text>Every certificate carries a code made from this results file's fingerprint and the entry's ID. If the file changes, every code changes.</Text>
            <Text style={{ fontFamily: mono, fontSize: 12, color: token("colors.muted") }}>sha256 {results.digest}</Text>
          </Column>
        </Grid>
        <Divider />
        <Text style={{ fontSize: 12, color: token("colors.muted") }}>
          Made with Podium, a Hyper Elements template. {file.event.organizer} · {file.event.contact}
        </Text>
      </Section>
    </Page>
  );
}

// A heading line break that reads well on desktop and wraps naturally on phones.
function LineBreakish() { return <Span style={{ fontFamily: serif, fontStyle: "italic" }}>{" "}</Span>; }

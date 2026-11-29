// The certificate: a landscape A4 PDF for each prize winner.
import { Column, Document, Heading, Row, Span, Table, TableCell, TableRow, Text } from "@hyper-elements/react";
import { money, type Ranked, type Results } from "../score";
import { ink, medal } from "../theme";

const S = "Instrument Serif", M = "IBM Plex Mono";

export default function Certificate({ results, entry }: { results: Results; entry: Ranked }) {
  const { file } = results;
  const e = entry;
  return (
    <Document size="A4" orientation="landscape" margin={28} title={`${e.entry.project}: ${e.prize?.title ?? "certificate"}`}
      style={{ backgroundColor: ink.paper, fontFamily: M, color: ink.ink }}>
      <Column style={{ border: `1px solid ${ink.ink}`, padding: 6 }}>
        <Column style={{ border: `3px solid ${medal(e.rank)}`, padding: [70, 56, 56], gap: 44, alignItems: "center" }}>
          <Column style={{ gap: 6, alignItems: "center" }}>
            <Text style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: ink.muted, textAlign: "center" }}>{file.event.organizer} · {file.event.dates}</Text>
            <Text style={{ fontSize: 13, letterSpacing: 3, textTransform: "uppercase", color: medal(e.rank), fontWeight: 600, textAlign: "center" }}>{e.prize?.title ?? "Placement"}</Text>
          </Column>
          <Column style={{ gap: 8, alignItems: "center" }}>
            <Text style={{ fontFamily: S, fontSize: 18, fontStyle: "italic", color: ink.muted, textAlign: "center" }}>This certifies that</Text>
            <Heading level={1} style={{ fontFamily: S, fontWeight: 400, fontSize: 72, lineHeight: 1, textAlign: "center" }}>{e.entry.project}</Heading>
            <Text style={{ fontFamily: S, fontSize: 20, textAlign: "center" }}>by {e.entry.team}: {e.entry.members.join(", ")}</Text>
            <Text style={{ fontFamily: S, fontSize: 18, fontStyle: "italic", color: ink.muted, textAlign: "center" }}>
              took {e.prize?.title.toLowerCase()} among {results.fieldSize} entries in {file.event.name}{e.prize ? `, winning ${money(e.prize.amount, file.event.currency)}` : ""}.
            </Text>
          </Column>
          <Table style={{ width: 700, cellPadding: [4, 6] }}>
            <TableRow>
              {e.criteria.map((c) => (
                <TableCell key={c.criterion.id} style={{ textAlign: "center", fontSize: 7, letterSpacing: 0.5, textTransform: "uppercase", color: ink.muted }}>{c.criterion.label}</TableCell>
              ))}
              <TableCell style={{ textAlign: "center", fontSize: 8, letterSpacing: 1, textTransform: "uppercase", color: ink.muted }}>Total</TableCell>
            </TableRow>
            <TableRow>
              {e.criteria.map((c) => (
                <TableCell key={c.criterion.id} style={{ textAlign: "center", fontSize: 18 }}>{c.mean.toFixed(1)}</TableCell>
              ))}
              <TableCell style={{ textAlign: "center", fontSize: 18, fontWeight: 600 }}>{e.total.toFixed(1)}</TableCell>
            </TableRow>
          </Table>
          <Row style={{ gap: 28, width: 680 }}>
            {file.judges.map((j) => (
              <Column key={j.id} style={{ gap: 2, border: { top: `1px solid ${ink.ink}` }, padding: [6, 0, 0] }}>
                <Text style={{ fontFamily: S, fontSize: 16 }}>{j.name}</Text>
                <Text style={{ fontSize: 8, letterSpacing: 1, textTransform: "uppercase", color: ink.muted }}>{j.role}</Text>
              </Column>
            ))}
          </Row>
          <Text style={{ fontSize: 8, color: ink.muted, textAlign: "center" }}>
            Verification code <Span style={{ fontWeight: 600, color: ink.ink }}>{e.code}</Span> · check it against the results file fingerprint at {file.event.resultsUrl}
          </Text>
        </Column>
      </Column>
    </Document>
  );
}

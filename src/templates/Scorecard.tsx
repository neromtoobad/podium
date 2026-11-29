// The scorecard: a personal email for every entrant, winners or not.
import { Button, Column, Divider, Email, Heading, Row, Section, Span, Text, token } from "@hyper-elements/react";
import { money, ordinal, type Ranked, type Results } from "../score";
import { ink, medal, mono, podium, webFonts } from "../theme";
import { Bar, Label } from "./parts";

export default function Scorecard({ results, entry }: { results: Results; entry: Ranked }) {
  const { file } = results;
  const e = entry;
  const placed = e.prize ? `${e.prize.title}, ${money(e.prize.amount, file.event.currency)}` : `${ordinal(e.rank)} of ${results.fieldSize}`;
  const above = results.ranked[e.rank - 2];
  const gap = above ? (above.total - e.total).toFixed(1) : null;
  return (
    <Email theme={podium} width={600} fonts={webFonts} title={`Your ${file.event.name} scorecard`}
      previewText={`${e.entry.project}: ${placed}. ${e.total.toFixed(1)} of 100, with every judge's marks.`}>
      <Section style={{ padding: [36, 32, 8], gap: 10 }}>
        <Label>Scorecard · {e.entry.id} · {file.event.name}</Label>
        <Heading level={1}>{e.entry.project}, {e.prize ? e.prize.title.toLowerCase() : `${ordinal(e.rank)} of ${results.fieldSize}`}.</Heading>
        <Text style={{ color: token("colors.muted") }}>
          For {e.entry.members.join(", ")} ({e.entry.team}). Here is how {file.judges.length} judges marked your entry, criterion by criterion.
        </Text>
      </Section>

      <Section style={{ padding: [12, 32] }}>
        <Row stackOnMobile={false} style={{ backgroundColor: token("colors.card"), border: { top: `1px solid ${ink.rule}`, right: `1px solid ${ink.rule}`, bottom: `1px solid ${ink.rule}`, left: `6px solid ${medal(e.rank)}` }, gap: 0 }}>
          <Column style={{ width: 8, backgroundColor: medal(e.rank) }}><Text style={{ fontSize: 1 }}>{" "}</Text></Column>
          <Column style={{ padding: [20, 22], gap: 2 }}>
            <Label>Weighted total</Label>
            <Text style={{ fontFamily: mono, fontSize: 34, fontWeight: 600, lineHeight: 1.1, mobile: { fontSize: 26 } }}>{e.total.toFixed(1)}<Span style={{ fontSize: 13, color: ink.muted }}>/100</Span></Text>
          </Column>
          <Column style={{ padding: [20, 22], gap: 2 }}>
            <Label>Place</Label>
            <Text style={{ fontFamily: mono, fontSize: 34, fontWeight: 600, lineHeight: 1.1, mobile: { fontSize: 26 } }}>{ordinal(e.rank)}<Span style={{ fontSize: 13, color: ink.muted }}>/{results.fieldSize}</Span></Text>
          </Column>
        </Row>
        {e.tieNote ? <Text style={{ fontSize: 13, fontStyle: "italic", padding: [8, 0, 0] }}>{e.tieNote}</Text> : null}
        {gap && !e.prize ? <Text style={{ fontSize: 13, color: token("colors.muted"), padding: [8, 0, 0] }}>{gap} points behind {above!.entry.project} in {ordinal(above!.rank)}.</Text> : null}
      </Section>

      <Section style={{ padding: [16, 32], gap: 14 }}>
        <Label>Criterion by criterion (out of 10)</Label>
        {e.criteria.map((c) => (
          <Column key={c.criterion.id} style={{ gap: 6 }}>
            <Row stackOnMobile={false} style={{ gap: 8 }}>
              <Column><Text style={{ fontWeight: 700 }}>{c.criterion.label} <Span style={{ fontWeight: 400, color: ink.muted, fontSize: 13 }}>· {Math.round(c.criterion.weight * 100)}% of the total</Span></Text></Column>
              <Column style={{ width: 80 }}><Text style={{ fontFamily: mono, fontWeight: 600, textAlign: "right" }}>{c.mean.toFixed(1)}</Text></Column>
            </Row>
            <Bar value={c.mean} width={536} color={c === e.strongest ? ink.gold : ink.ink} />
            <Text style={{ fontFamily: mono, fontSize: 12, color: token("colors.muted") }}>
              {file.judges.map((j, i) => `${j.name.split(" ")[0]} ${c.byJudge[i]}`).join(" · ")} · field median {c.fieldMedian.toFixed(1)} · {ordinal(c.rankOnCriterion)} in the field
              {c.split ? " · judges split by 4+ points" : ""}
            </Text>
          </Column>
        ))}
      </Section>

      <Section style={{ padding: [16, 32], gap: 12 }}>
        <Column style={{ backgroundColor: ink.ink, padding: 28, gap: 12 }}>
          <Text style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: ink.gold }}>{e.moveUp ? "What it would have taken" : "Your margin"}</Text>
          {e.moveUp ? (
            <>
              <Text style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 24, lineHeight: 1.25, color: ink.card }}>
                {e.moveUp.gap === 0
                  ? `You tied ${e.moveUp.above} on points. Here is the smallest change that would have put you ${ordinal(e.moveUp.place)} outright.`
                  : `${e.moveUp.gap.toFixed(1)} points behind ${e.moveUp.above} in ${ordinal(e.moveUp.place)}. Here is the smallest change that would have closed it.`}
              </Text>
              {e.moveUp.options.length ? (
                e.moveUp.options.slice(0, 3).map((o) => (
                  <Text key={o.criterion.id} style={{ color: ink.card, fontSize: 14 }}>
                    <Span style={{ fontFamily: mono, fontWeight: 600, color: ink.gold }}>+{o.marks} {o.marks === 1 ? "mark" : "marks"}</Span>{" "}
                    on {o.criterion.label}, from any of the judges <Span style={{ color: "#a9a292" }}>({o.headroom} left below the maximum)</Span>
                  </Text>
                ))
              ) : (
                <Text style={{ color: ink.card, fontSize: 14 }}>No single criterion could have closed it: it would take better marks across several.</Text>
              )}
              <Text style={{ color: "#a9a292", fontSize: 12 }}>Worked out by re-adding your total with the extra marks, exactly as the real one was added.</Text>
            </>
          ) : (
            <Text style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 24, lineHeight: 1.25, color: ink.card }}>
              You won by {e.margin!.toFixed(1)} points over {results.ranked[1]?.entry.project}.
            </Text>
          )}
        </Column>
      </Section>

      <Section style={{ padding: [16, 32], gap: 12 }}>
        <Column style={{ apply: ["card"], gap: 12 }}>
          <Label>What the judges wrote</Label>
          {e.notes.map((n) => (
            <Column key={n.judge.id} style={{ gap: 2 }}>
              <Text style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 20, lineHeight: 1.3 }}>“{n.text}”</Text>
              <Text style={{ fontSize: 12, color: token("colors.muted") }}>{n.judge.name}, {n.judge.role}</Text>
            </Column>
          ))}
        </Column>
        <Row style={{ gap: 16 }}>
          <Column style={{ gap: 2 }}><Label>Strongest</Label><Text style={{ fontWeight: 700 }}>{e.strongest.criterion.label}, {e.strongest.mean.toFixed(1)}</Text></Column>
          <Column style={{ gap: 2 }}><Label>Most room to grow</Label><Text style={{ fontWeight: 700 }}>{e.weakest.criterion.label}, {e.weakest.mean.toFixed(1)}</Text></Column>
        </Row>
        <Button href={file.event.resultsUrl}>See where everyone landed</Button>
      </Section>

      <Section style={{ padding: [16, 32, 36], gap: 8 }}>
        <Divider />
        <Text style={{ fontSize: 12, color: token("colors.muted") }}>
          Each criterion is the mean of the judges' whole-number marks; the total is those means times the weights, times 10, rounded once at the end.
          Verification code <Span style={{ fontFamily: mono }}>{e.code}</Span>. Think a mark is wrong? Reply to {file.event.contact} with this code.
        </Text>
      </Section>
    </Email>
  );
}

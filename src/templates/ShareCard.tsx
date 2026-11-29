// The share card: a 1200×630 PNG each winner can post.
import { Canvas, Circle, Column, Heading, Row, Svg, Text } from "@hyper-elements/react";
import { ordinal, type Ranked, type Results } from "../score";
import { ink, medal } from "../theme";

const S = "Instrument Serif", M = "IBM Plex Mono";

export default function ShareCard({ results, entry }: { results: Results; entry: Ranked }) {
  const { file } = results;
  const e = entry;
  return (
    <Canvas width={1200} height={630} title={`${e.entry.project}, ${e.prize?.title ?? ordinal(e.rank)}`}
      style={{ backgroundColor: ink.paper, padding: 72, justifyContent: "space-between", fontFamily: M, color: ink.ink }}>
      <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 20, letterSpacing: 3, textTransform: "uppercase", color: ink.muted }}>{file.event.name}</Text>
        <Svg width={64} height={64} viewBox="0 0 64 64">
          <Circle cx={32} cy={32} r={30} style={{ fill: medal(e.rank) }} />
          <Circle cx={32} cy={32} r={20} style={{ fill: medal(e.rank), stroke: ink.paper, strokeWidth: 3 }} />
        </Svg>
      </Row>
      <Column style={{ gap: 12 }}>
        <Text style={{ fontSize: 26, letterSpacing: 3, textTransform: "uppercase", color: medal(e.rank), fontWeight: 600 }}>{e.prize?.title ?? `${ordinal(e.rank)} place`}</Text>
        <Heading level={1} fit={{ sizes: [150, 128, 110, 92], maxLines: 1 }} style={{ fontFamily: S, fontWeight: 400, lineHeight: 1 }}>{e.entry.project}</Heading>
        <Text style={{ fontFamily: S, fontSize: 34, fontStyle: "italic", color: ink.muted }}>by {e.entry.team}</Text>
      </Column>
      <Row style={{ justifyContent: "space-between", alignItems: "end", border: { top: `2px solid ${ink.ink}` }, padding: [20, 0, 0] }}>
        <Text style={{ fontSize: 22, color: ink.muted }}>{ordinal(e.rank)} of {results.fieldSize} entries · {file.judges.length} judges</Text>
        <Text style={{ width: 360, textAlign: "right", fontSize: 44, fontWeight: 600, lineHeight: 1 }}>{e.total.toFixed(1)} / 100</Text>
      </Row>
    </Canvas>
  );
}

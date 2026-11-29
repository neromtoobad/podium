import { Table, TableCell, TableRow, Text } from "@hyper-elements/react";
import { ink } from "../theme";

/** A score bar made of two table cells, so classic Outlook draws it too. */
export function Bar({ value, max = 10, width = 220, color = ink.ink }: { value: number; max?: number; width?: number; color?: string }) {
  const filled = Math.max(2, Math.round((value / max) * width));
  return (
    <Table style={{ width, borderCollapse: "collapse" }}>
      <TableRow style={{ height: 8 }}>
        <TableCell style={{ width: filled, backgroundColor: color, padding: 0, fontSize: 1, lineHeight: "8px" }}>{" "}</TableCell>
        <TableCell style={{ width: width - filled, backgroundColor: ink.wash, padding: 0, fontSize: 1, lineHeight: "8px" }}>{" "}</TableCell>
      </TableRow>
    </Table>
  );
}

export const Label = ({ children }: { children: React.ReactNode }) => <Text style={{ apply: ["label"] }}>{children}</Text>;

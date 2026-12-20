import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppText, Card, Icon, StatusChip } from "../../components";
import { spacing } from "../../theme";
import { DateTile } from "./DateTile";
import { type Slot } from "./types";

function minutes(start: string, end: string) {
  const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  return m(end) - m(start);
}

export function SlotCard({
  slot,
  showFaculty,
  children,
}: {
  slot: Slot;
  showFaculty?: boolean;
  children?: ReactNode;
}) {
  const open = slot.status === "open";
  return (
    <Card>
      <View style={styles.row}>
        <DateTile
          date={slot.date}
          tone={open ? "tintMint" : "muted"}
          fg={open ? "mint" : "textMuted"}
        />
        <View style={styles.info}>
          <AppText variant="subheading">
            {slot.start} – {slot.end}
          </AppText>
          <View style={styles.meta}>
            <Icon name="time-outline" size={13} color="textMuted" />
            <AppText variant="caption" color="textMuted">
              {minutes(slot.start, slot.end)} min
              {showFaculty ? ` · ${slot.facultyName}` : ""}
            </AppText>
          </View>
        </View>
        <StatusChip
          label={open ? "Open" : "Booked"}
          tone={open ? "success" : "neutral"}
        />
      </View>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  info: { flex: 1, gap: spacing.xxs },
  meta: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
});

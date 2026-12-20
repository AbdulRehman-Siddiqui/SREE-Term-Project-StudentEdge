import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppText, Card, StatusChip, type ChipTone } from "../../components";
import { spacing, type ColorName } from "../../theme";
import { redactPhoneNumbers } from "../posts/rules/phone";
import { DateTile } from "./DateTile";
import {
  REQUEST_STATUS_LABELS,
  type RequestStatus,
} from "./rules/requestRules";
import { type SlotRequest } from "./types";

const TONES: Record<RequestStatus, ChipTone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
  withdrawn: "neutral",
};
const TILE: Record<RequestStatus, [ColorName, ColorName]> = {
  pending: ["tintAmber", "warning"],
  approved: ["tintMint", "mint"],
  rejected: ["tintPink", "pink"],
  withdrawn: ["muted", "textMuted"],
};

export function RequestCard({
  request,
  viewer,
  children,
}: {
  request: SlotRequest;
  viewer: "student" | "faculty";
  children?: ReactNode;
}) {
  const [tone, fg] = TILE[request.status];
  return (
    <Card>
      <View style={styles.row}>
        <DateTile date={request.date} tone={tone} fg={fg} />
        <View style={styles.info}>
          <AppText variant="subheading">
            {request.start} – {request.end}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {viewer === "student"
              ? request.facultyName
              : `${request.studentName}${request.studentRoll ? ` · ${request.studentRoll}` : ""}`}
          </AppText>
        </View>
        <StatusChip
          label={REQUEST_STATUS_LABELS[request.status]}
          tone={TONES[request.status]}
        />
      </View>
      {request.topic ? (
        <AppText color="textMuted">
          <AppText variant="bodyMedium">Topic </AppText>
          {redactPhoneNumbers(request.topic)}
        </AppText>
      ) : null}
      {request.status === "approved" && viewer === "student" ? (
        <AppText variant="caption" color="mint">
          Approved. Visit the teacher’s office at this time.
        </AppText>
      ) : null}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  info: { flex: 1, gap: spacing.xxs },
});

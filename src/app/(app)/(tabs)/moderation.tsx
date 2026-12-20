import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import {
  AppText,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  Button,
  HeroCard,
  StatusChip,
  TopBar,
  useToast,
} from "../../../components";
import { useProfile } from "../../../features/auth/AuthProvider";
import { ROLE_LABELS, type Role } from "../../../features/auth/types";
import { redactPhoneNumbers } from "../../../features/posts/rules/phone";
import { timeAgo } from "../../../features/posts/time";
import type { ReportCaseView } from "../../../features/reports/types";
import { friendlyError } from "../../../services/errors";
import {
  dismissReport,
  subscribeToEscalatedReports,
} from "../../../services/reports";
import { spacing } from "../../../theme";

export default function ModerationScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [cases, setCases] = useState<ReportCaseView[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [toDismiss, setToDismiss] = useState<ReportCaseView | null>(null);
  const [busy, setBusy] = useState(false);
  const isAdmin = profile.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    return subscribeToEscalatedReports(
      (c) => {
        setCases(c);
        setError(null);
      },
      (e) => setError(friendlyError(e, "Could not load reports.")),
    );
  }, [attempt, isAdmin]);

  async function dismiss() {
    if (!toDismiss) return;
    setBusy(true);
    try {
      await dismissReport(toDismiss.targetId);
      toast("Report dismissed.", "success");
      setToDismiss(null);
    } catch (e) {
      toast(friendlyError(e, "Could not dismiss the report."), "error");
    } finally {
      setBusy(false);
    }
  }

  let body;
  if (!isAdmin)
    body = <EmptyState icon="lock-closed-outline" title="Admins only" />;
  else if (error)
    body = (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setAttempt((a) => a + 1);
        }}
      />
    );
  else if (!cases) body = <LoadingState message="Loading reports…" />;
  else
    body = (
      <FlatList
        data={cases}
        keyExtractor={(c) => c.targetId}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <HeroCard
            eyebrow="Escalated at 3 distinct reporters"
            title="Moderation"
            value={String(cases.length)}
            valueLabel={
              cases.length === 1 ? "user needs review" : "users need review"
            }
            stats={[
              {
                label: "Reporters",
                value: String(cases.reduce((n, c) => n + c.reporterCount, 0)),
                icon: "people-outline",
              },
              {
                label: "Reasons",
                value: String(cases.reduce((n, c) => n + c.reasons.length, 0)),
                icon: "flag-outline",
              },
              {
                label: "Students",
                value: String(
                  cases.filter((c) => c.targetRole === "student").length,
                ),
                icon: "school-outline",
              },
            ]}
          />
        }
        renderItem={({ item }) => (
          <Card highlight="primary">
            <View style={styles.row}>
              <AppText variant="subheading">{item.targetName}</AppText>
              <StatusChip label="Escalated" tone="danger" />
            </View>
            <AppText variant="caption" color="textMuted">
              {ROLE_LABELS[item.targetRole as Role] ?? item.targetRole} ·{" "}
              {item.reporterCount} distinct reporters
              {item.escalatedAt
                ? ` · escalated ${timeAgo(item.escalatedAt)}`
                : ""}
            </AppText>
            {item.reasons.slice(0, 5).map((r, i) => (
              <AppText key={i}>
                • {r.reason}
                {r.details ? `: ${redactPhoneNumbers(r.details)}` : ""}
              </AppText>
            ))}
            <Button
              title="Dismiss report"
              variant="secondary"
              icon="close-circle-outline"
              onPress={() => setToDismiss(item)}
            />
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="shield-checkmark-outline"
            title="No escalated reports"
            message="Users reported by 3 or more different people appear here."
          />
        }
      />
    );

  return (
    <>
      <TopBar title="Moderation" subtitle="Escalated user reports" />
      <View style={styles.fill}>{body}</View>
      <ConfirmDialog
        visible={!!toDismiss}
        title="Dismiss this report?"
        message="It leaves the queue. It comes back only if 3 new people report this user."
        confirmLabel="Dismiss"
        busy={busy}
        onConfirm={dismiss}
        onCancel={() => setToDismiss(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
});

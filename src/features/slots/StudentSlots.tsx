import { useEffect, useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import {
  AppText,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  HeroCard,
  Input,
  LoadingState,
  SegmentedControl,
  useToast,
} from "../../components";
import { friendlyError } from "../../services/errors";
import {
  requestSlot,
  subscribeToMyRequests,
  subscribeToOpenSlots,
  withdrawRequest,
} from "../../services/slots";
import { colors, radius, spacing } from "../../theme";
import type { UserProfile } from "../auth/types";
import { containsPhoneNumber } from "../posts/rules/phone";
import { RequestCard } from "./RequestCard";
import { requestBlocker } from "./rules/requestRules";
import { SlotCard } from "./SlotCard";
import { formatSlotDate, type Slot, type SlotRequest } from "./types";

type View_ = "slots" | "requests";

/** Students: open slots they can request, and their requests with status. */
export function StudentSlots({ profile }: { profile: UserProfile }) {
  const toast = useToast();
  const [view, setView] = useState<View_>("slots");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [requests, setRequests] = useState<SlotRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [requesting, setRequesting] = useState<Slot | null>(null);
  const [topic, setTopic] = useState("");
  const [topicError, setTopicError] = useState<string | null>(null);
  const [toWithdraw, setToWithdraw] = useState<SlotRequest | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onError = (e: Error) =>
      setError(friendlyError(e, "Could not load counselling slots."));
    const a = subscribeToOpenSlots((s) => {
      setSlots(s);
      setError(null);
    }, onError);
    const b = subscribeToMyRequests(profile.uid, setRequests, onError);
    return () => {
      a();
      b();
    };
  }, [profile.uid, attempt]);

  const pendingCount = useMemo(
    () => (requests ?? []).filter((r) => r.status === "pending").length,
    [requests],
  );

  async function send() {
    if (!requesting) return;
    if (containsPhoneNumber(topic)) {
      setTopicError("Remove phone numbers.");
      return;
    }
    setBusy(true);
    try {
      await requestSlot(profile, requesting, topic);
      toast(
        "Request sent. You will see the teacher’s answer under My requests.",
        "success",
      );
      setRequesting(null);
      setTopic("");
    } catch (e) {
      toast(
        friendlyError(
          e,
          "Could not send the request. The slot may no longer be open.",
        ),
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    if (!toWithdraw) return;
    setBusy(true);
    try {
      await withdrawRequest(toWithdraw.id);
      toast("Request withdrawn.", "success");
      setToWithdraw(null);
    } catch (e) {
      toast(friendlyError(e, "Could not withdraw the request."), "error");
    } finally {
      setBusy(false);
    }
  }

  let body;
  if (error)
    body = (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setAttempt((a) => a + 1);
        }}
      />
    );
  else if (!slots || !requests)
    body = <LoadingState message="Loading counselling…" />;
  else if (view === "slots")
    body = (
      <FlatList
        ListHeaderComponent={
          <HeroCard
            eyebrow="Office hours · Mon–Fri"
            title="Book time with a teacher"
            value={String(slots.length)}
            valueLabel={slots.length === 1 ? "open slot" : "open slots"}
            stats={[
              {
                label: "Pending",
                value: String(pendingCount),
                icon: "hourglass-outline",
              },
              {
                label: "Approved",
                value: String(
                  requests.filter((r) => r.status === "approved").length,
                ),
                icon: "checkmark-circle-outline",
              },
              {
                label: "Teachers",
                value: String(new Set(slots.map((x) => x.facultyId)).size),
                icon: "school-outline",
              },
            ]}
          />
        }
        data={slots}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const blocker = requestBlocker(item, item.id, requests, new Date());
          return (
            <SlotCard slot={item} showFaculty>
              {blocker ? (
                <AppText variant="caption" color="textMuted">
                  {blocker}
                </AppText>
              ) : (
                <Button
                  title="Request this slot"
                  icon="hand-left-outline"
                  onPress={() => {
                    setTopicError(null);
                    setRequesting(item);
                  }}
                />
              )}
            </SlotCard>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No open slots"
            message="When teachers open counselling slots, they will appear here."
          />
        }
      />
    );
  else
    body = (
      <FlatList
        data={requests}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <RequestCard request={item} viewer="student">
            {item.status === "pending" ? (
              <Button
                title="Withdraw request"
                variant="secondary"
                onPress={() => setToWithdraw(item)}
              />
            ) : null}
          </RequestCard>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="hand-left-outline"
            title="No requests yet"
            message="Request an open slot to book counselling."
          />
        }
      />
    );

  return (
    <>
      <View style={styles.header}>
        <SegmentedControl<View_>
          accessibilityLabel="Counselling view"
          value={view}
          onChange={setView}
          options={[
            { value: "slots", label: "Open slots" },
            {
              value: "requests",
              label: pendingCount
                ? `My requests (${pendingCount})`
                : "My requests",
            },
          ]}
        />
      </View>
      <View style={styles.fill}>{body}</View>

      <Modal
        transparent
        visible={!!requesting}
        animationType="fade"
        onRequestClose={() => setRequesting(null)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={busy ? undefined : () => setRequesting(null)}
        >
          <Pressable style={styles.sheet}>
            <AppText variant="heading">Request counselling</AppText>
            {requesting ? (
              <AppText color="textMuted">
                {formatSlotDate(requesting.date)}, {requesting.start}–
                {requesting.end} with {requesting.facultyName}
              </AppText>
            ) : null}
            <Input
              label="What would you like to discuss?"
              multiline
              value={topic}
              onChangeText={setTopic}
              maxLength={300}
              error={topicError}
              helper="Optional"
            />
            <View style={styles.row}>
              <Button
                title="Cancel"
                variant="ghost"
                style={styles.flex}
                disabled={busy}
                onPress={() => setRequesting(null)}
              />
              <Button
                title="Send request"
                style={styles.flex}
                loading={busy}
                onPress={send}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <ConfirmDialog
        visible={!!toWithdraw}
        title="Withdraw this request?"
        message="The teacher will no longer see it."
        confirmLabel="Withdraw"
        destructive
        busy={busy}
        onConfirm={withdraw}
        onCancel={() => setToWithdraw(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "center",
    padding: spacing.xl,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  row: { flexDirection: "row", gap: spacing.sm },
  flex: { flex: 1 },
});

import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
  HeroCard,
  useToast,
} from "../../components";
import { friendlyError } from "../../services/errors";
import {
  approveRequest,
  deleteSlot,
  rejectRequest,
  subscribeToFacultyRequests,
  subscribeToFacultySlots,
} from "../../services/slots";
import { spacing } from "../../theme";
import type { UserProfile } from "../auth/types";
import { RequestCard } from "./RequestCard";
import { SlotCard } from "./SlotCard";
import { formatSlotDate, type Slot, type SlotRequest } from "./types";

/** Faculty: the slots they marked available for counselling. */
type Tab = "slots" | "requests";

export function FacultySlots({ profile }: { profile: UserProfile }) {
  const toast = useToast();
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [toDelete, setToDelete] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("slots");
  const [requests, setRequests] = useState<SlotRequest[] | null>(null);
  const [deciding, setDeciding] = useState<string | null>(null);

  useEffect(
    () =>
      subscribeToFacultyRequests(profile.uid, setRequests, (e) =>
        setError(friendlyError(e, "Could not load requests.")),
      ),
    [profile.uid, attempt],
  );
  const pending = useMemo(
    () => (requests ?? []).filter((r) => r.status === "pending"),
    [requests],
  );
  const decided = useMemo(
    () => (requests ?? []).filter((r) => r.status !== "pending"),
    [requests],
  );

  async function decide(r: SlotRequest, approve: boolean) {
    setDeciding(r.id);
    try {
      if (approve) await approveRequest(r);
      else await rejectRequest(r.id);
      toast(
        approve ? "Approved. The slot is now booked." : "Request rejected.",
        "success",
      );
    } catch (e) {
      toast(friendlyError(e, "Could not update the request."), "error");
    } finally {
      setDeciding(null);
    }
  }

  useEffect(
    () =>
      subscribeToFacultySlots(
        profile.uid,
        (s) => {
          setSlots(s);
          setError(null);
        },
        (e) => setError(friendlyError(e, "Could not load your slots.")),
      ),
    [profile.uid, attempt],
  );

  async function remove() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await deleteSlot(toDelete);
      toast("Slot deleted.", "success");
      setToDelete(null);
    } catch (e) {
      toast(
        friendlyError(
          e,
          "Could not delete the slot. Booked slots cannot be deleted.",
        ),
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setAttempt((a) => a + 1);
        }}
      />
    );
  if (!slots || !requests)
    return <LoadingState message="Loading your slots…" />;

  return (
    <>
      <View style={styles.action}>
        <SegmentedControl<Tab>
          accessibilityLabel="Counselling view"
          value={tab}
          onChange={setTab}
          options={[
            { value: "slots", label: "My slots" },
            {
              value: "requests",
              label: pending.length
                ? `Requests (${pending.length})`
                : "Requests",
            },
          ]}
        />
      </View>
      {tab === "requests" ? (
        <FlatList
          data={[...pending, ...decided]}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <RequestCard request={item} viewer="faculty">
              {item.status === "pending" ? (
                <View style={styles.row}>
                  <Button
                    title="Reject"
                    variant="secondary"
                    style={styles.flex}
                    disabled={!!deciding}
                    onPress={() => decide(item, false)}
                  />
                  <Button
                    title="Approve"
                    variant="primary"
                    style={styles.flex}
                    loading={deciding === item.id}
                    disabled={!!deciding}
                    onPress={() => decide(item, true)}
                  />
                </View>
              ) : null}
            </RequestCard>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="mail-open-outline"
              title="No requests yet"
              message="Student requests for your open slots will appear here."
            />
          }
        />
      ) : (
        <FlatList
          data={slots}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <HeroCard
              accent
              eyebrow="Your office hours"
              title="Counselling"
              value={String(slots.filter((x) => x.status === "open").length)}
              valueLabel="open slots"
              stats={[
                {
                  label: "Booked",
                  value: String(
                    slots.filter((x) => x.status === "booked").length,
                  ),
                  icon: "checkmark-circle-outline",
                },
                {
                  label: "Pending",
                  value: String(pending.length),
                  icon: "hourglass-outline",
                },
                {
                  label: "Decided",
                  value: String(decided.length),
                  icon: "mail-open-outline",
                },
              ]}
            >
              <Button
                title="Add counselling slot"
                variant="secondary"
                icon="add"
                onPress={() => router.push("/slots/new")}
              />
            </HeroCard>
          }
          renderItem={({ item }) => (
            <SlotCard slot={item}>
              {item.status === "open" ? (
                <Button
                  title="Delete slot"
                  variant="secondary"
                  icon="trash-outline"
                  onPress={() => setToDelete(item)}
                />
              ) : null}
            </SlotCard>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No upcoming slots"
              message="Mark some of your office hours as available so students can book counselling."
            />
          }
        />
      )}
      <ConfirmDialog
        visible={!!toDelete}
        title="Delete this slot?"
        message={
          toDelete
            ? `${formatSlotDate(toDelete.date)}, ${toDelete.start}–${toDelete.end}`
            : undefined
        }
        confirmLabel="Delete"
        destructive
        busy={busy}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  action: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  row: { flexDirection: "row", gap: spacing.sm },
  flex: { flex: 1 },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});

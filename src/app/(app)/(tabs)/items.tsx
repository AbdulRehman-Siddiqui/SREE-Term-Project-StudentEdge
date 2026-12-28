import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import {
  Button,
  RoundButton,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  HeroCard,
  LoadingState,
  SegmentedControl,
  TopBar,
  useToast,
} from "../../../components";
import { useProfile } from "../../../features/auth/AuthProvider";
import { ItemCard } from "../../../features/items/ItemCard";
import { canReport } from "../../../features/moderation/moderationService";
import { ReportButton } from "../../../features/reports/ReportButton";
import type { Item, ItemStatus } from "../../../features/items/types";
import { friendlyError } from "../../../services/errors";
import {
  markItemResolved,
  respondToItem,
  subscribeToItems,
  subscribeToMyItemResponses,
  subscribeToResponsesForReporter,
  withdrawItemResponse,
} from "../../../services/items";
import {
  RESPONSE_LABELS,
  RESPONSE_TYPES,
  responseBlocker,
  responseCountLabel,
  responseKey,
  type ResponseType,
} from "../../../features/items/rules/claim";
import { spacing } from "../../../theme";

export default function LostAndFoundScreen() {
  const profile = useProfile();
  const toast = useToast();
  const [status, setStatus] = useState<ItemStatus>("open");
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [toResolve, setToResolve] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);
  const [responded, setResponded] = useState<Set<string>>(new Set());
  const [responseCounts, setResponseCounts] = useState<Record<string, Partial<Record<ResponseType, number>>>>(
    {},
  );
  const [responding, setResponding] = useState<string | null>(null);

  useEffect(
    () => subscribeToMyItemResponses(profile.uid, setResponded, () => {}),
    [profile.uid],
  );
  useEffect(
    () =>
      subscribeToResponsesForReporter(
        profile.uid,
        (list) =>
          setResponseCounts(
            list.reduce<Record<string, Partial<Record<ResponseType, number>>>>(
              (acc, r) => {
                const c = { ...acc[r.itemId] };
                c[r.type] = (c[r.type] ?? 0) + 1;
                return { ...acc, [r.itemId]: c };
              },
              {},
            ),
          ),
        () => {},
      ),
    [profile.uid],
  );

  async function toggleResponse(item: Item, type: ResponseType) {
    const key = responseKey(item.id, type);
    setResponding(key);
    try {
      if (responded.has(key)) {
        await withdrawItemResponse(item.id, profile.uid, type);
        toast("Response withdrawn.", "info");
      } else {
        await respondToItem(profile, item, type);
        toast(
          type === "found"
            ? `${item.reporterName} will see that you found it and can email you.`
            : `${item.reporterName} will see that it is yours and can email you.`,
          "success",
        );
      }
    } catch (e) {
      toast(
        friendlyError(
          e,
          `Could not save "${RESPONSE_LABELS[type].action}". Please try again.`,
        ),
        "error",
      );
    } finally {
      setResponding(null);
    }
  }

  useEffect(
    () =>
      subscribeToItems(
        status,
        (i) => {
          setItems(i);
          setError(null);
        },
        (e) =>
          setError(friendlyError(e, "Could not load lost and found items.")),
      ),
    [status, attempt],
  );

  async function resolve() {
    if (!toResolve) return;
    setBusy(true);
    try {
      await markItemResolved(toResolve.id);
      toast("Marked as resolved. Thank you!", "success");
      setToResolve(null);
    } catch (e) {
      toast(friendlyError(e, "Could not update the item."), "error");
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
  else if (!items) body = <LoadingState message="Loading items…" />;
  else
    body = (
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <HeroCard
            accent={profile.role === "faculty"}
            eyebrow={
              status === "open"
                ? "On campus right now"
                : "Back with their owners"
            }
            title="Lost & Found"
            value={String(items.length)}
            valueLabel={status === "open" ? "open reports" : "items returned"}
            stats={[
              {
                label: "Lost",
                value: String(items.filter((i) => i.kind === "lost").length),
                icon: "help-circle-outline",
              },
              {
                label: "Found",
                value: String(items.filter((i) => i.kind === "found").length),
                icon: "hand-left-outline",
              },
              {
                label: "Yours",
                value: String(
                  items.filter((i) => i.reporterId === profile.uid).length,
                ),
                icon: "person-outline",
              },
            ]}
          >
            <View style={styles.heroActions}>
              <Button
                title="Report lost"
                icon="help-circle-outline"
                variant="secondary"
                style={[styles.flex, styles.tight]}
                onPress={() =>
                  router.push({
                    pathname: "/items/new",
                    params: { kind: "lost" },
                  })
                }
              />
              <Button
                title="Report found"
                icon="hand-left-outline"
                variant="secondary"
                style={[styles.flex, styles.tight]}
                onPress={() =>
                  router.push({
                    pathname: "/items/new",
                    params: { kind: "found" },
                  })
                }
              />
            </View>
          </HeroCard>
        }
        renderItem={({ item }) => (
          <ItemCard item={item}>
            {item.status === "open" && item.reporterId === profile.uid ? (
              <>
                {responseCountLabel(responseCounts[item.id] ?? {}) ? (
                  <Button
                    title={responseCountLabel(responseCounts[item.id] ?? {})!}
                    icon="people-outline"
                    onPress={() => router.push("/item-responses")}
                  />
                ) : null}
                <Button
                  title="Mark as resolved"
                  variant="secondary"
                  icon="checkmark-done-outline"
                  onPress={() => setToResolve(item)}
                />
              </>
            ) : canReport({ viewerId: profile.uid, viewerRole: profile.role, targetId: item.reporterId }).ok ? (
              <>
                {!responseBlocker(profile.uid, item) ? (
                  <View style={styles.respond}>
                    {RESPONSE_TYPES.map((type) => {
                      const key = responseKey(item.id, type);
                      const on = responded.has(key);
                      return (
                        <Button
                          key={type}
                          title={
                            on
                              ? RESPONSE_LABELS[type].done
                              : RESPONSE_LABELS[type].action
                          }
                          variant={
                            on
                              ? "secondary"
                              : type === "found"
                                ? "primary"
                                : "accent"
                          }
                          icon={
                            on
                              ? "checkmark-circle"
                              : type === "found"
                                ? "hand-left-outline"
                                : "person-outline"
                          }
                          loading={responding === key}
                          style={[styles.flex, styles.tight]}
                          onPress={() => toggleResponse(item, type)}
                        />
                      );
                    })}
                  </View>
                ) : null}
                <ReportButton
                  userId={item.reporterId}
                  name={item.reporterName}
                />
              </>
            ) : null}
          </ItemCard>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title={
              status === "open" ? "Nothing reported" : "No resolved items yet"
            }
            message={
              status === "open"
                ? "Lost something or found something on campus? Report it with a photo."
                : "Items marked as returned will show here."
            }
          />
        }
      />
    );

  return (
    <>
      <TopBar
        title="Lost & Found"
        subtitle="Help items find their owners"
        accent={profile.role === "faculty"}
        right={
          <RoundButton
            dark
            icon="add"
            label="Report a lost or found item"
            onPress={() => router.push("/items/new")}
          />
        }
      />
      <View style={styles.header}>
        <SegmentedControl<ItemStatus>
          accessibilityLabel="Item status"
          value={status}
          onChange={(s) => {
            setItems(null);
            setStatus(s);
          }}
          options={[
            { value: "open", label: "Open" },
            { value: "resolved", label: "Resolved" },
          ]}
        />
      </View>
      <View style={styles.fill}>{body}</View>
      <ConfirmDialog
        visible={!!toResolve}
        title="Mark as resolved?"
        message="Do this once the item is back with its owner. It moves to the Resolved list."
        confirmLabel="Mark resolved"
        busy={busy}
        onConfirm={resolve}
        onCancel={() => setToResolve(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  heroActions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs },
  flex: { flex: 1 },
  tight: { paddingHorizontal: spacing.sm },
  respond: { flexDirection: "row", gap: spacing.sm },
  fill: { flex: 1 },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});

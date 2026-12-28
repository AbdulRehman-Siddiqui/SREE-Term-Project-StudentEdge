import { router } from "expo-router";
import { FlatList, StyleSheet, View } from "react-native";
import {
  Button,
  RoundButton,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
  TopBar,
} from "../../../components";
import { useProfile } from "../../../features/auth/AuthProvider";
import { ItemCard } from "../../../features/items/ItemCard";
import { ItemsHero } from "../../../features/items/ItemsHero";
import { canReport } from "../../../features/moderation/moderationService";
import { ReportButton } from "../../../features/reports/ReportButton";
import { useItemList } from "../../../features/items/useItemList";
import { useItemResponses } from "../../../features/items/useItemResponses";
import { useResolveItem } from "../../../features/items/useResolveItem";
import type { ItemStatus } from "../../../features/items/types";
import {
  RESPONSE_LABELS,
  RESPONSE_TYPES,
  responseBlocker,
  responseCountLabel,
  responseKey,
} from "../../../features/items/rules/claim";
import { spacing } from "../../../theme";

export default function LostAndFoundScreen() {
  const profile = useProfile();
  const { status, items, error, changeStatus, retry } = useItemList();
  const resolving = useResolveItem();
  const responses = useItemResponses(profile);

  let body;
  if (error)
    body = (
      <ErrorState
        message={error}
        onRetry={retry}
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
          <ItemsHero items={items} status={status} profile={profile} />
        }
        renderItem={({ item }) => (
          <ItemCard item={item}>
            {item.status === "open" && item.reporterId === profile.uid ? (
              <>
                {responseCountLabel(responses.counts[item.id] ?? {}) ? (
                  <Button
                    title={responseCountLabel(responses.counts[item.id] ?? {})!}
                    icon="people-outline"
                    onPress={() => router.push("/item-responses")}
                  />
                ) : null}
                <Button
                  title="Mark as resolved"
                  variant="secondary"
                  icon="checkmark-done-outline"
                  onPress={() => resolving.ask(item)}
                />
              </>
            ) : canReport({ viewerId: profile.uid, viewerRole: profile.role, targetId: item.reporterId }).ok ? (
              <>
                {!responseBlocker(profile.uid, item) ? (
                  <View style={styles.respond}>
                    {RESPONSE_TYPES.map((type) => {
                      const key = responseKey(item.id, type);
                      const on = responses.responded.has(key);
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
                          loading={responses.responding === key}
                          style={[styles.flex, styles.tight]}
                          onPress={() => responses.toggle(item, type)}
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
          onChange={changeStatus}
          options={[
            { value: "open", label: "Open" },
            { value: "resolved", label: "Resolved" },
          ]}
        />
      </View>
      <View style={styles.fill}>{body}</View>
      <ConfirmDialog
        visible={resolving.asking}
        title="Mark as resolved?"
        message="Do this once the item is back with its owner. It moves to the Resolved list."
        confirmLabel="Mark resolved"
        busy={resolving.busy}
        onConfirm={resolving.confirm}
        onCancel={resolving.cancel}
      />
    </>
  );
}

const styles = StyleSheet.create({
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

import { router } from "expo-router";
import { FlatList, StyleSheet, View } from "react-native";
import {
  RoundButton,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
  TopBar,
} from "../../../components";
import { useProfile } from "../../../features/auth/AuthProvider";
import { ItemActions } from "../../../features/items/ItemActions";
import { ItemCard } from "../../../features/items/ItemCard";
import { ItemsHero } from "../../../features/items/ItemsHero";
import { useItemList } from "../../../features/items/useItemList";
import { useItemResponses } from "../../../features/items/useItemResponses";
import { useResolveItem } from "../../../features/items/useResolveItem";
import type { ItemStatus } from "../../../features/items/types";
import { spacing } from "../../../theme";

export default function LostAndFoundScreen() {
  const profile = useProfile();
  const { status, items, error, changeStatus, retry } = useItemList();
  const resolving = useResolveItem();
  const responses = useItemResponses(profile);

  let body;
  if (error)
    body = <ErrorState message={error} onRetry={retry} />;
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
            <ItemActions
              item={item}
              profile={profile}
              responses={responses}
              onResolve={resolving.ask}
            />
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
  fill: { flex: 1 },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});

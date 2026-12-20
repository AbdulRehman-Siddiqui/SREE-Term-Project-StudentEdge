import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import {
  Button,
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
import { firstName } from "../../../features/auth/name";
import { ROLE_LABELS } from "../../../features/auth/types";
import { PostCard } from "../../../features/posts/PostCard";
import { canReport } from "../../../features/moderation/moderationService";
import { ReportButton } from "../../../features/reports/ReportButton";
import type { Post, PostType } from "../../../features/posts/types";
import { friendlyError } from "../../../services/errors";
import {
  deletePost,
  expressInterest,
  subscribeToFeed,
  subscribeToInterestsForAuthor,
  subscribeToMyInterests,
  withdrawInterest,
} from "../../../services/posts";
import {
  interestBlocker,
  interestCountLabel,
} from "../../../features/posts/rules/interest";
import { spacing } from "../../../theme";

type Filter = "all" | PostType;

export default function FeedScreen() {
  const profile = useProfile();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [attempt, setAttempt] = useState(0);
  const [toDelete, setToDelete] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [mine, setMine] = useState<Set<string>>(new Set());
  const [interestCounts, setInterestCounts] = useState<Record<string, number>>(
    {},
  );
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    const onError = () => {}; // the feed still works without interest data
    if (profile.role === "student")
      return subscribeToMyInterests(profile.uid, setMine, onError);
    if (profile.role === "alumnus")
      return subscribeToInterestsForAuthor(
        profile.uid,
        (list) =>
          setInterestCounts(
            list.reduce<Record<string, number>>(
              (acc, i) => ({ ...acc, [i.postId]: (acc[i.postId] ?? 0) + 1 }),
              {},
            ),
          ),
        onError,
      );
  }, [profile.uid, profile.role]);

  async function toggleInterest(post: Post) {
    setToggling(post.id);
    try {
      if (mine.has(post.id)) {
        await withdrawInterest(post.id, profile.uid);
        toast("Interest withdrawn.", "info");
      } else {
        await expressInterest(profile, post);
        toast(
          `${post.authorName} can now see you are interested and reach you on your UCP email.`,
          "success",
        );
      }
    } catch (e) {
      toast(
        friendlyError(e, "Could not update your interest. Please try again."),
        "error",
      );
    } finally {
      setToggling(null);
    }
  }

  function footerFor(post: Post) {
    if (profile.role === "alumnus" && post.authorId === profile.uid) {
      const n = interestCounts[post.id] ?? 0;
      return (
        <Button
          title={n ? interestCountLabel(n) : "No interested students yet"}
          variant="secondary"
          icon="people-outline"
          disabled={!n}
          onPress={() => router.push("/interests")}
        />
      );
    }
    if (interestBlocker(profile.role, profile.uid, post)) return null;
    const on = mine.has(post.id);
    return (
      <Button
        title={
          on
            ? "Interested · tap to withdraw"
            : post.type === "referral"
              ? "I’m interested in this referral"
              : "I’d like this mentorship"
        }
        variant={on ? "secondary" : "primary"}
        icon={on ? "checkmark-circle" : "hand-right-outline"}
        loading={toggling === post.id}
        onPress={() => toggleInterest(post)}
      />
    );
  }
  const toast = useToast();

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deletePost(toDelete.id);
      toast("Post deleted.", "success");
      setToDelete(null);
    } catch (e) {
      toast(friendlyError(e, "Could not delete the post."), "error");
    } finally {
      setDeleting(false);
    }
  }

  useEffect(() => {
    return subscribeToFeed(
      (p) => {
        setPosts(p);
        setError(null);
      },
      (e) => setError(friendlyError(e, "Could not load the feed.")),
    );
  }, [attempt]);

  const visible = useMemo(
    () => (posts ?? []).filter((p) => filter === "all" || p.type === filter),
    [posts, filter],
  );
  const counts = useMemo(() => {
    const all = posts ?? [];
    return {
      referrals: all.filter((p) => p.type === "referral").length,
      mentorship: all.filter((p) => p.type === "mentorship").length,
      total: all.length,
    };
  }, [posts]);
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const hero = (
    <HeroCard
      eyebrow={`${greeting} · ${ROLE_LABELS[profile.role]}`}
      title={`Hi, ${firstName(profile.displayName)}`}
      value={String(counts.total)}
      valueLabel={
        counts.total === 1
          ? "opportunity from alumni"
          : "opportunities from alumni"
      }
      accent={profile.role === "faculty"}
      stats={[
        {
          label: "Referrals",
          value: String(counts.referrals),
          icon: "briefcase-outline",
        },
        {
          label: "Mentorship",
          value: String(counts.mentorship),
          icon: "people-outline",
        },
        {
          label: "Alumni",
          value: String(new Set((posts ?? []).map((p) => p.authorId)).size),
          icon: "school-outline",
        },
      ]}
    />
  );

  let body;
  if (error)
    body = (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setPosts(null);
          setAttempt((a) => a + 1);
        }}
      />
    );
  else if (!posts) body = <LoadingState message="Loading posts…" />;
  else
    body = (
      <FlatList
        data={visible}
        ListHeaderComponent={hero}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            footer={footerFor(item)}
            actions={
              item.authorId === profile.uid ? (
                <Button
                  title="Delete"
                  variant="ghost"
                  icon="trash-outline"
                  onPress={() => setToDelete(item)}
                  style={styles.delete}
                />
              ) : canReport({ viewerId: profile.uid, viewerRole: profile.role, targetId: item.authorId }).ok ? (
                <ReportButton userId={item.authorId} name={item.authorName} />
              ) : null
            }
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="newspaper-outline"
            title="No posts yet"
            message={
              filter === "all"
                ? "Referral and mentorship offers from alumni will appear here as soon as they are posted."
                : "No posts of this type yet."
            }
          />
        }
      />
    );

  return (
    <>
      <TopBar
        title="Alumni feed"
        subtitle="Referrals and mentorship from UCP alumni"
        accent={profile.role === "faculty"}
      />
      <View style={styles.filters}>
        <SegmentedControl<Filter>
          accessibilityLabel="Filter posts"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "referral", label: "Referrals" },
            { value: "mentorship", label: "Mentorship" },
          ]}
        />
      </View>
      {profile.role === "alumnus" ? (
        <View style={styles.filters}>
          <Button
            title="Post a referral or mentorship offer"
            icon="add-circle-outline"
            onPress={() => router.push("/posts/new")}
          />
        </View>
      ) : null}
      <View style={styles.fill}>{body}</View>
      <ConfirmDialog
        visible={!!toDelete}
        title="Delete this post?"
        message="It will be removed from the feed for everyone."
        confirmLabel="Delete"
        destructive
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  delete: { height: 36, paddingHorizontal: spacing.sm },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});

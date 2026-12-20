import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText, ConfirmDialog, Icon, Screen, TopBar, useToast, type IconName } from '../../../components';
import { useAuth, useProfile } from '../../../features/auth/AuthProvider';
import { initials } from '../../../features/auth/name';
import { ROLE_LABELS, type UserProfile } from '../../../features/auth/types';
import { friendlyError } from '../../../services/errors';
import { colors, radius, shadow, spacing, type ColorName } from '../../../theme';

interface Shortcut {
  label: string;
  hint: string;
  icon: IconName;
  bg: ColorName;
  fg: ColorName;
  href: Href;
}

const SHORTCUTS: Record<UserProfile['role'], Shortcut[]> = {
  student: [
    { label: 'My CV', hint: 'Build, preview and save as PDF', icon: 'document-text', bg: 'tintPurple', fg: 'primary', href: '/cv' },
    { label: 'Counselling', hint: 'Book time with a teacher', icon: 'calendar', bg: 'tintMint', fg: 'mint', href: '/counselling' },
    { label: 'Lost & Found', hint: 'Report or find an item', icon: 'search', bg: 'tintAmber', fg: 'warning', href: '/items' },
  ],
  alumnus: [
    { label: 'New post', hint: 'Share a referral or mentorship offer', icon: 'add-circle', bg: 'tintPurple', fg: 'primary', href: '/posts/new' },
    { label: 'Interested students', hint: 'Students who want your referrals', icon: 'people', bg: 'tintMint', fg: 'mint', href: '/interests' },
    { label: 'Alumni feed', hint: 'See what others are offering', icon: 'newspaper', bg: 'tintBlue', fg: 'info', href: '/' },
  ],
  faculty: [
    { label: 'Counselling slots', hint: 'Open slots and answer requests', icon: 'calendar', bg: 'tintAmber', fg: 'warning', href: '/counselling' },
    { label: 'Lost & Found', hint: 'Report or find an item', icon: 'search', bg: 'tintMint', fg: 'mint', href: '/items' },
  ],
  admin: [
    { label: 'Moderation', hint: 'Review escalated reports', icon: 'shield-checkmark', bg: 'tintPink', fg: 'pink', href: '/moderation' },
    { label: 'Alumni feed', hint: 'See and remove posts', icon: 'newspaper', bg: 'tintBlue', fg: 'info', href: '/' },
  ],
};

/** "L1F21BSCS0123" → "BSCS · Fall 2021". */
function programmeFromRoll(roll: string | null): string | null {
  const m = roll?.match(/^L\d([FS])(\d{2})([A-Z]+)\d{4}$/);
  if (!m) return null;
  return `${m[3]} · ${m[1] === 'F' ? 'Fall' : 'Spring'} 20${m[2]}`;
}

export default function ProfileScreen() {
  const profile = useProfile();
  const { signOut } = useAuth();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const faculty = profile.role === 'faculty';
  const programme = programmeFromRoll(profile.rollNumber);

  async function doSignOut() {
    setBusy(true);
    try {
      await signOut();
    } catch (e) {
      toast(friendlyError(e), 'error');
      setBusy(false);
      setConfirm(false);
    }
  }

  return (
    <>
      <TopBar title="Profile" accent={faculty} />
      <Screen scroll>
        <View style={[styles.banner, faculty && { backgroundColor: colors.accent }]}>
          <View style={styles.avatar}>
            <AppText variant="heading" color={faculty ? 'warning' : 'primary'}>
              {initials(profile.displayName) || '?'}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="heading" color={faculty ? 'text' : 'textOnPrimary'} numberOfLines={1}>
              {profile.displayName}
            </AppText>
            <AppText variant="caption" color={faculty ? 'text' : 'textOnPrimaryMuted'} numberOfLines={1}>
              {programme ?? profile.email}
            </AppText>
          </View>
          <View style={[styles.rolePill, faculty && { backgroundColor: colors.surface }]}>
            <AppText variant="label" color={faculty ? 'warning' : 'textOnPrimary'}>
              {ROLE_LABELS[profile.role]}
            </AppText>
          </View>
        </View>

        <Section title="Shortcuts">
          {SHORTCUTS[profile.role].map((s, i) => (
            <ListRow key={s.label} first={i === 0} icon={s.icon} bg={s.bg} fg={s.fg} label={s.label} hint={s.hint} onPress={() => router.navigate(s.href)} />
          ))}
        </Section>

        <Section title="Account">
          <ListRow first icon="mail" bg="tintBlue" fg="info" label="Email" hint={profile.email} />
          {profile.rollNumber ? <ListRow icon="id-card" bg="tintPurple" fg="primary" label="Roll number" hint={profile.rollNumber} /> : null}
          <ListRow
            icon="shield-checkmark"
            bg="tintMint"
            fg="mint"
            label="Privacy"
            hint="Your phone number is never shown in Student-Edge"
          />
        </Section>

        <Section>
          <ListRow first icon="log-out" bg="tintPink" fg="pink" label="Sign out" danger onPress={() => setConfirm(true)} busy={busy} />
        </Section>

        <AppText variant="caption" color="textMuted" align="center">
          Student-Edge v1.0 · University of Central Punjab
        </AppText>
      </Screen>
      <ConfirmDialog
        visible={confirm}
        title="Sign out?"
        message="You can sign back in at any time."
        confirmLabel="Sign out"
        destructive
        busy={busy}
        onConfirm={doSignOut}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}

function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      {title ? (
        <AppText variant="label" color="textMuted" style={styles.sectionTitle}>
          {title}
        </AppText>
      ) : null}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

function ListRow({
  icon,
  bg,
  fg,
  label,
  hint,
  onPress,
  first,
  danger,
  busy,
}: {
  icon: IconName;
  bg: ColorName;
  fg: ColorName;
  label: string;
  hint?: string;
  onPress?: () => void;
  first?: boolean;
  danger?: boolean;
  busy?: boolean;
}) {
  const content = (
    <>
      <View style={[styles.tile, { backgroundColor: colors[bg] }]}>
        <Icon name={icon} size={18} color={fg} />
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyMedium" color={danger ? 'pink' : 'text'}>
          {label}
        </AppText>
        {hint ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1} selectable={!onPress}>
            {hint}
          </AppText>
        ) : null}
      </View>
      {busy ? <ActivityIndicator color={colors.textMuted} /> : onPress ? <Icon name="chevron-forward" size={18} color="textMuted" /> : null}
    </>
  );
  const style = [styles.row, !first && styles.divider];
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={busy} style={({ pressed }) => [style, pressed && { backgroundColor: colors.muted }]}>
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: spacing.xxs },
  banner: {
    backgroundColor: colors.primary,
    borderRadius: radius.xxl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rolePill: { backgroundColor: colors.onPrimaryTile, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  section: { gap: spacing.sm },
  sectionTitle: { paddingHorizontal: spacing.xs },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, minHeight: 60 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  tile: { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});

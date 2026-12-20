import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import type { Role } from '../../../features/auth/types';
import { colors, radius, sizes, spacing } from '../../../theme';

interface TabDef {
  name: string;
  title: string;
  icon: IconName;
  roles: Role[];
}

const ALL: Role[] = ['student', 'alumnus', 'faculty', 'admin'];

/** Tabs per role. A tab whose roles do not include the user's role is hidden (href: null). */
export const TABS: TabDef[] = [
  { name: 'index', title: 'Feed', icon: 'newspaper-outline', roles: ALL },
  { name: 'cv', title: 'CV', icon: 'document-text-outline', roles: ['student'] },
  { name: 'items', title: 'Lost & Found', icon: 'search-outline', roles: ['student', 'faculty'] },
  { name: 'counselling', title: 'Counselling', icon: 'calendar-outline', roles: ['student', 'faculty'] },
  { name: 'moderation', title: 'Moderation', icon: 'shield-outline', roles: ['admin'] },
  { name: 'profile', title: 'Profile', icon: 'person-circle-outline', roles: ALL },
];

export default function TabsLayout() {
  const { role } = useProfile();
  const insets = useSafeAreaInsets();
  const active = role === 'faculty' ? colors.accent : colors.primary;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        // Floating white pill; the active tab is a filled dark circle (amber for faculty).
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          marginHorizontal: spacing.xl,
          bottom: insets.bottom + spacing.md,
          height: sizes.tabBarHeight,
          paddingTop: spacing.sm + 2,
          paddingBottom: spacing.sm + 2,
          borderRadius: radius.pill,
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: colors.border,
          borderTopColor: colors.border,
          shadowColor: colors.text,
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 6,
        },
        sceneStyle: { backgroundColor: colors.background, paddingBottom: sizes.tabBarHeight + insets.bottom + spacing.lg },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarAccessibilityLabel: t.title,
            href: t.roles.includes(role) ? undefined : null,
            tabBarIcon: ({ focused }) => (
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radius.pill,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? active : 'transparent',
                }}
              >
                <Ionicons
                  name={focused ? (t.icon.replace('-outline', '') as IconName) : t.icon}
                  size={21}
                  color={focused ? (role === 'faculty' ? colors.text : colors.textOnPrimary) : colors.textMuted}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

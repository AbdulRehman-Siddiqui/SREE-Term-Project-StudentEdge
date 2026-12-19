import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { IconName } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import type { Role } from '../../../features/auth/types';
import { colors, fonts } from '../../../theme';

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
  const tint = role === 'faculty' ? colors.accent : colors.primary;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tint,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            href: t.roles.includes(role) ? undefined : null,
            tabBarIcon: ({ color, size }) => <Ionicons name={t.icon} size={size} color={typeof color === "string" ? color : undefined} />,
          }}
        />
      ))}
    </Tabs>
  );
}

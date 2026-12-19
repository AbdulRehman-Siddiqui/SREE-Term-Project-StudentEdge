import { AppText, Card, Screen, StatusChip, TopBar } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { firstName } from '../../../features/auth/name';
import { ROLE_LABELS } from '../../../features/auth/types';

export default function HomeScreen() {
  const profile = useProfile();
  return (
    <>
      <TopBar title={`Hi, ${firstName(profile.displayName)}`} subtitle="Student-Edge" accent={profile.role === 'faculty'} />
      <Screen scroll>
        <Card highlight={profile.role === 'faculty' ? 'accent' : 'primary'}>
          <StatusChip label={ROLE_LABELS[profile.role]} tone={profile.role === 'faculty' ? 'accent' : 'primary'} />
          <AppText variant="heading">Welcome to Student-Edge</AppText>
          <AppText color="textMuted">{profile.role === 'alumnus' ? 'Signed in as a UCP alumnus.' : 'You are signed in with your UCP account.'}</AppText>
        </Card>
      </Screen>
    </>
  );
}

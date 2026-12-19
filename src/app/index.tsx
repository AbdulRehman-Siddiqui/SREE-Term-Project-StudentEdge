import { AppText, Card, EmptyState, Screen, TopBar } from '../components';

export default function Home() {
  return (
    <>
      <TopBar title="Student-Edge" subtitle="UCP" />
      <Screen scroll>
        <Card>
          <AppText variant="heading">Scaffold ready</AppText>
          <AppText color="textMuted">Theme, components and Firebase emulators are wired up.</AppText>
        </Card>
        <EmptyState title="Nothing here yet" message="Features arrive story by story." />
      </Screen>
    </>
  );
}

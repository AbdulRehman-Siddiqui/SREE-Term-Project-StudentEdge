import { useLocalSearchParams } from 'expo-router';
import { AppText, Button, Card, goBack, Input, Screen, SegmentedControl, TopBar } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { FieldError } from '../../../features/items/FieldError';
import { PhotoField } from '../../../features/items/PhotoField';
import { canReportItems, DESCRIPTION_MAX, LOCATION_MAX, type ItemKind } from '../../../features/items/rules/validateItem';
import { useReportItemForm } from '../../../features/items/useReportItemForm';

export default function ReportItemScreen() {
  const profile = useProfile();
  const { kind: kindParam } = useLocalSearchParams<{ kind?: string }>();
  const { draft, errors, busy, saveError, update, choosePhoto, submit } = useReportItemForm(profile, kindParam);

  return (
    <>
      <TopBar title="Report an item" subtitle="Lost or found on campus" onBack={() => goBack('/items')} accent={profile.role === 'faculty'} />
      <Screen scroll>
        {!canReportItems(profile.role) ? (
          <AppText color="textMuted">Lost & Found reports are for students and faculty.</AppText>
        ) : (
          <Card>
            <AppText variant="label">Kind *</AppText>
            <SegmentedControl<ItemKind>
              accessibilityLabel="Lost or found"
              value={draft.kind}
              onChange={(kind) => update({ kind })}
              options={[
                { value: 'lost', label: 'I lost something' },
                { value: 'found', label: 'I found something' },
              ]}
            />
            <FieldError message={errors.kind} />

            <PhotoField uri={draft.photoUri} error={errors.photoUri} onChoose={choosePhoto} />

            <Input
              label="Description"
              required
              multiline
              value={draft.description}
              onChangeText={(description) => update({ description })}
              error={errors.description}
              maxLength={DESCRIPTION_MAX}
              helper="Colour, brand, distinctive marks. No phone numbers."
            />
            <Input
              label="Location"
              required
              value={draft.location}
              onChangeText={(location) => update({ location })}
              error={errors.location}
              maxLength={LOCATION_MAX}
              placeholder="e.g. Library, 2nd floor"
            />
            {saveError ? <AppText color="danger" accessibilityRole="alert">{saveError}</AppText> : null}
            <Button title="Submit report" icon="send-outline" loading={busy} onPress={submit} />
          </Card>
        )}
      </Screen>
    </>
  );
}

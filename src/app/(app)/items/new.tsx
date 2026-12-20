import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText, Button, Card, goBack, Input, Screen, SegmentedControl, TopBar, useToast } from '../../../components';
import { useProfile } from '../../../features/auth/AuthProvider';
import { DESCRIPTION_MAX, LOCATION_MAX, validateItem, type ItemDraft, type ItemErrors, type ItemKind } from '../../../features/items/rules/validateItem';
import { friendlyError } from '../../../services/errors';
import { reportItem } from '../../../services/items';
import { pickPhoto } from '../../../services/photos';
import { colors, radius, spacing } from '../../../theme';

export default function ReportItemScreen() {
  const profile = useProfile();
  const toast = useToast();
  const { kind: kindParam } = useLocalSearchParams<{ kind?: string }>();
  const [draft, setDraft] = useState<ItemDraft>({ kind: kindParam === 'lost' || kindParam === 'found' ? kindParam : null, description: '', location: '', photoUri: null });
  const [errors, setErrors] = useState<ItemErrors>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const allowed = profile.role === 'student' || profile.role === 'faculty';

  async function choose(source: 'camera' | 'library') {
    try {
      const uri = await pickPhoto(source);
      if (uri) setDraft((d) => ({ ...d, photoUri: uri }));
    } catch (e) {
      toast(friendlyError(e, 'Could not open the camera or gallery.'), 'error');
    }
  }

  async function submit() {
    const e = validateItem(draft);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setError(null);
    try {
      await reportItem(profile, { kind: draft.kind!, description: draft.description, location: draft.location, photoUri: draft.photoUri! });
      toast('Reported. It is now listed as open.', 'success');
      goBack('/items');
    } catch (err) {
      setError(friendlyError(err, 'Could not upload your report. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <>
      <TopBar title="Report an item" subtitle="Lost or found on campus" onBack={() => goBack('/items')} accent={profile.role === 'faculty'} />
      <Screen scroll>
        {!allowed ? (
          <AppText color="textMuted">Lost & Found reports are for students and faculty.</AppText>
        ) : (
          <Card>
            <AppText variant="label">Kind *</AppText>
            <SegmentedControl<ItemKind>
              accessibilityLabel="Lost or found"
              value={draft.kind}
              onChange={(kind) => setDraft({ ...draft, kind })}
              options={[
                { value: 'lost', label: 'I lost something' },
                { value: 'found', label: 'I found something' },
              ]}
            />
            {errors.kind ? <AppText variant="caption" color="danger">{errors.kind}</AppText> : null}

            <AppText variant="label">
              Photo <AppText variant="label" color="danger">*</AppText>
            </AppText>
            {draft.photoUri ? (
              <Image source={{ uri: draft.photoUri }} style={styles.photo} accessibilityLabel="Selected photo" />
            ) : (
              <View style={[styles.photo, styles.placeholder, errors.photoUri ? styles.placeholderError : null]}>
                <AppText color="textMuted">No photo yet</AppText>
              </View>
            )}
            <View style={styles.row}>
              <Button title="Camera" variant="secondary" icon="camera-outline" style={styles.flex} onPress={() => choose('camera')} />
              <Button title="Gallery" variant="secondary" icon="image-outline" style={styles.flex} onPress={() => choose('library')} />
            </View>
            {errors.photoUri ? <AppText variant="caption" color="danger">{errors.photoUri}</AppText> : null}

            <Input
              label="Description"
              required
              multiline
              value={draft.description}
              onChangeText={(description) => setDraft({ ...draft, description })}
              error={errors.description}
              maxLength={DESCRIPTION_MAX}
              helper="Colour, brand, distinctive marks. No phone numbers."
            />
            <Input
              label="Location"
              required
              value={draft.location}
              onChangeText={(location) => setDraft({ ...draft, location })}
              error={errors.location}
              maxLength={LOCATION_MAX}
              placeholder="e.g. Library, 2nd floor"
            />
            {error ? <AppText color="danger" accessibilityRole="alert">{error}</AppText> : null}
            <Button title="Submit report" icon="send-outline" loading={busy} onPress={submit} />
          </Card>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md },
  placeholder: { backgroundColor: colors.background, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  placeholderError: { borderColor: colors.danger },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});

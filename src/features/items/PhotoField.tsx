import { Image, StyleSheet, View } from 'react-native';
import { AppText, Button } from '../../components';
import type { PhotoSource } from '../../services/photos';
import { colors, radius, spacing } from '../../theme';
import { FieldError } from './FieldError';

/** Required photo: preview or placeholder, with camera and gallery buttons. */
export function PhotoField({ uri, error, onChoose }: { uri: string | null; error?: string; onChoose: (source: PhotoSource) => void }) {
  return (
    <>
      <AppText variant="label">
        Photo <AppText variant="label" color="danger">*</AppText>
      </AppText>
      {uri ? (
        <Image source={{ uri }} style={styles.photo} accessibilityLabel="Selected photo" />
      ) : (
        <View style={[styles.photo, styles.placeholder, error ? styles.placeholderError : null]}>
          <AppText color="textMuted">No photo yet</AppText>
        </View>
      )}
      <View style={styles.row}>
        <Button title="Camera" variant="secondary" icon="camera-outline" style={styles.flex} onPress={() => onChoose('camera')} />
        <Button title="Gallery" variant="secondary" icon="image-outline" style={styles.flex} onPress={() => onChoose('library')} />
      </View>
      <FieldError message={error} />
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

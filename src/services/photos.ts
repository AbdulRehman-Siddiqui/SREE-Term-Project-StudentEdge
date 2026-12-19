import * as ImagePicker from 'expo-image-picker';
import { UserFacingError } from './errors';

/** Lets the user take or choose a photo. Returns its local URI, or null if cancelled. */
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  const permission =
    source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new UserFacingError(source === 'camera' ? 'Allow camera access to take a photo.' : 'Allow photo access to choose a picture.');
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [4, 3] };
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets[0]) return null;
  return result.assets[0].uri;
}

import * as ImagePicker from 'expo-image-picker';
import { PHOTO_ASPECT, PHOTO_QUALITY } from '../features/items/constants';
import { UserFacingError } from './errors';

export type PhotoSource = 'camera' | 'library';

/** Lets the user take or choose a photo. Returns its local URI, or null if cancelled. */
export async function pickPhoto(source: PhotoSource): Promise<string | null> {
  const permission =
    source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new UserFacingError(source === 'camera' ? 'Allow camera access to take a photo.' : 'Allow photo access to choose a picture.');
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: PHOTO_QUALITY, allowsEditing: true, aspect: PHOTO_ASPECT };
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets[0]) return null;
  return result.assets[0].uri;
}

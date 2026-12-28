import { DEFAULT_PHOTO_TYPE, ITEM_PHOTO_FOLDER } from '../constants';
import type { ItemKind } from './validateItem';

/** A validated report, ready to save. */
export interface NewItem {
  kind: ItemKind;
  description: string;
  location: string;
  photoUri: string;
}

/** items/{uid}/{time}.jpg: storage.rules only lets people write to their own folder. */
export function itemPhotoPath(uid: string, now: number): string {
  return `${ITEM_PHOTO_FOLDER}/${uid}/${now}.jpg`;
}

/** The file's own type when it is an image, otherwise JPEG (some devices report no type). */
export function photoContentType(blobType: string): string {
  return blobType.startsWith('image/') ? blobType : DEFAULT_PHOTO_TYPE;
}

/** The fields of a new items/{id} record, except createdAt, which the server sets. */
export function newItemRecord(reporter: { uid: string; displayName: string }, item: NewItem, photo: { url: string; path: string }) {
  return {
    reporterId: reporter.uid,
    reporterName: reporter.displayName,
    kind: item.kind,
    description: item.description.trim(),
    location: item.location.trim(),
    photoUrl: photo.url,
    photoPath: photo.path,
    status: 'open' as const,
  };
}

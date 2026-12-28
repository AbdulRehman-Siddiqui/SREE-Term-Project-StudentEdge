# Program slice: saving a new Lost & Found item

- **Function:** `reportItem`, which saves a new item
- **Code version:** commit `5fde725` (after the STUD-14 refactoring)
- **Slicing criterion:** the photo URL value written to Firestore when an item is created, which is the value of `photoUrl` in the record passed to `addDoc` in `reportItem`

The line numbers are the real ones in each file. `reportItem` calls the other functions below, so they are printed in full. Imports, constants and Firebase or Expo code are left out.

## Code

### `src/services/items.ts`

```text
 52  async function uploadPhoto(uid: string, localUri: string): Promise<{ url: string; path: string }> {
 53    const blob = await (await fetch(localUri)).blob();
 54    const path = itemPhotoPath(uid, Date.now());
 55    const r = ref(storage, path);
 56    await uploadBytes(r, blob, { contentType: photoContentType(blob.type) });
 57    return { url: await getDownloadURL(r), path };
 58  }

 60  export async function reportItem(reporter: { uid: string; displayName: string }, item: NewItem) {
 61    const photo = await uploadPhoto(reporter.uid, item.photoUri);
 62    await addDoc(items, { ...newItemRecord(reporter, item, photo), createdAt: serverTimestamp() });
 63  }
```

### `src/features/items/rules/newItem.ts`

```text
  4  /** A validated report, ready to save. */
  5  export interface NewItem {
  6    kind: ItemKind;
  7    description: string;
  8    location: string;
  9    photoUri: string;
 10  }

 12  /** items/{uid}/{time}.jpg: storage.rules only lets people write to their own folder. */
 13  export function itemPhotoPath(uid: string, now: number): string {
 14    return `${ITEM_PHOTO_FOLDER}/${uid}/${now}.jpg`;
 15  }

 17  /** The file's own type when it is an image, otherwise JPEG (some devices report no type). */
 18  export function photoContentType(blobType: string): string {
 19    return blobType.startsWith('image/') ? blobType : DEFAULT_PHOTO_TYPE;
 20  }

 22  /** The fields of a new items/{id} record, except createdAt, which the server sets. */
 23  export function newItemRecord(reporter: { uid: string; displayName: string }, item: NewItem, photo: { url: string; path: string }) {
 24    return {
 25      reporterId: reporter.uid,
 26      reporterName: reporter.displayName,
 27      kind: item.kind,
 28      description: item.description.trim(),
 29      location: item.location.trim(),
 30      photoUrl: photo.url,
 31      photoPath: photo.path,
 32      status: 'open' as const,
 33    };
 34  }
```

## Slice

_To be done by hand by the team._

## Claude Code check

_To be filled in later._

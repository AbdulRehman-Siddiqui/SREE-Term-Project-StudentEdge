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

**Type:** static backward slice.
**Criterion:** `<items.ts line 62, photoUrl>`, the photo URL in the record saved by `addDoc`.

| File | Line | Code (short) | Why it is in the slice |
|---|---|---|---|
| items.ts | 62 | `addDoc(items, { ...newItemRecord(reporter, item, photo), … })` | The criterion: saves the record holding photoUrl |
| newItem.ts | 23 | `newItemRecord(reporter, item, photo)` | Receives `photo`, the value's source |
| newItem.ts | 24 | `return { … }` | Returns the record that holds `photoUrl` to line 62 |
| newItem.ts | 30 | `photoUrl: photo.url` | Sets the field from `photo.url` |
| items.ts | 60 | `reportItem(reporter, item)` | Brings in `reporter.uid` and `item.photoUri` |
| items.ts | 61 | `photo = await uploadPhoto(reporter.uid, item.photoUri)` | Defines `photo` |
| items.ts | 52 | `uploadPhoto(uid, localUri)` | Receives the user ID and file |
| items.ts | 53 | `blob = await (await fetch(localUri)).blob()` | The file to upload; if it fails, no URL |
| items.ts | 54 | `path = itemPhotoPath(uid, Date.now())` | The path decides the URL |
| newItem.ts | 13–14 | `` `${ITEM_PHOTO_FOLDER}/${uid}/${now}.jpg` `` | Builds the path from folder, user ID and time |
| items.ts | 55 | `r = ref(storage, path)` | The storage reference the URL points to |
| items.ts | 56 | `uploadBytes(r, blob, …)` | The URL exists only after a successful upload |
| newItem.ts | 18–19 | `blobType.startsWith('image/') ? blobType : DEFAULT_PHOTO_TYPE` | Line 56 uses this type; `storage.rules` refuses files that are not images, so a wrong type means no URL |
| items.ts | 57 | `url: await getDownloadURL(r)` | Produces the URL value |

**Left out:** the other record fields (newItem.ts 25–29, 31, 32) and `createdAt` do not affect the URL; the `NewItem` interface (5–10) is a type, not a statement.

**What the slice tells us**
- In our code, the saved photo URL depends on the reporter's user ID, the time of upload, the folder name and a successful upload of the chosen file. Firebase adds its own access token to the link. The description, location and kind never affect it.
- Before the refactoring, the same logic was in two functions in `items.ts` (`reportItem` and `uploadPhoto`). The slice now also passes through three small functions, `itemPhotoPath`, `photoContentType` and `newItemRecord`, which can be tested without Firebase.
- For STUD-14, the AI matching service can read the photo through `photoPath` and `photoUrl` from this one place. A wrong saved URL most likely comes from these 16 lines, so they are the first place to test and debug.

## Claude Code check

Claude Code checked the team's hand-made slice against the code at `5fde725`.

- **Correct:** the slice type, the criterion and all 12 original rows, including their line numbers.
- **Missing:** `photoContentType` (newItem.ts 18–19), which line 56 depends on, and the return statement at newItem.ts 24.
- **Corrected:** the comparison with the code before the refactoring, which said the logic was in the screen, and two claims that were too strong ("only three things" and "only these 12 lines").

Claude Code made these corrections at the team's request, after the team had finished its own slice.

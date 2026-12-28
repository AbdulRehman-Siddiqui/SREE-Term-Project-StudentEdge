# STUD-14: Lost & Found refactoring

Each smell from [STUD-14-code-smells.md](STUD-14-code-smells.md), the refactoring applied, and the code before and after. Long code is shortened with `…`.

## Test results

The characterization test pins the validation messages, the saved record, the photo path, the list order, status changes, and what the three screens show.

| | Result | File |
|---|---|---|
| Before (`9d9ca63`) | 45 tests and 12 snapshots passed | [lostfound-before.txt](test-results/lostfound-before.txt) |
| After (`5fde725`) | 45 tests and 12 snapshots passed | [lostfound-after.txt](test-results/lostfound-after.txt) |

There are 17 refactoring commits. The test was run on each one and always gave **45 of 45 tests and 12 of 12 snapshots passed**. The test and snapshot files are identical before and after; not even the import lines changed.

The refactored app was also run against the Firebase emulators with the real security rules: report an item with a photo, respond as a second student, undo, and mark it resolved. Everything worked, with no page errors.

## Effect

| Measure | Before | After |
|---|---:|---:|
| Longest function, Lost & Found tab | 293 lines | 84 lines |
| Longest function, report form | 98 lines | 54 lines |
| Lost & Found functions with complexity above 5 | 5 | 2 |
| Highest complexity in Lost & Found | 10 | 9 |
| Average complexity in Lost & Found | 1.94 | 1.65 |
| Number of Lost & Found functions | 71 | 91 |

The total complexity rose from 138 to 150, because splitting code adds functions and each one counts as at least 1. Details: [complexity-before.md](metrics/complexity-before.md) and [complexity-after.md](metrics/complexity-after.md).

## S1: large component (tab)

**Refactoring:** split component. The data logic moved to hooks (S2), the header to `ItemsHero`, and the buttons to `ItemActions` (S3).
**Commit:** `b2c60b9` (header)

Before, inside the 293-line screen:

```tsx
ListHeaderComponent={
  <HeroCard
    accent={profile.role === "faculty"}
    eyebrow={status === "open" ? "On campus right now" : "Back with their owners"}
    title="Lost & Found"
    value={String(items.length)}
    stats={[
      { label: "Lost", value: String(items.filter((i) => i.kind === "lost").length), … },
      …
    ]}
  >
    … two report buttons …
  </HeroCard>
}
```

After:

```tsx
ListHeaderComponent={
  <ItemsHero items={items} status={status} profile={profile} />
}
```

## S2: mixed UI and data logic (tab)

**Refactoring:** extract pure functions, then extract hooks: `useItemResponses`, `useItemList` and `useResolveItem`.
**Commits:** `08831c3`, `978a397`, `a48feaf`, `443f0cc`

Before:

```tsx
const [status, setStatus] = useState<ItemStatus>("open");
const [items, setItems] = useState<Item[] | null>(null);
const [error, setError] = useState<string | null>(null);
const [attempt, setAttempt] = useState(0);
const [toResolve, setToResolve] = useState<Item | null>(null);
const [busy, setBusy] = useState(false);
const [responded, setResponded] = useState<Set<string>>(new Set());
const [responseCounts, setResponseCounts] = useState<…>({});
const [responding, setResponding] = useState<string | null>(null);
// … 3 effects and 2 async functions
```

After:

```tsx
const { status, items, error, changeStatus, retry } = useItemList();
const resolving = useResolveItem();
const responses = useItemResponses(profile);
```

## S3: deeply nested conditional JSX (tab)

**Refactoring:** split component, replace nested conditions with early returns and a lookup table.
**Commit:** `0a5ed5c`

Before:

```tsx
{item.status === "open" && item.reporterId === profile.uid ? (
  <>…</>
) : canReport({ … }).ok ? (
  <>
    {!responseBlocker(profile.uid, item) ? (
      … variant={on ? "secondary" : type === "found" ? "primary" : "accent"} …
    ) : null}
    <ReportButton … />
  </>
) : null}
```

After:

```tsx
if (item.status === 'open' && item.reporterId === profile.uid) {
  return <OwnerActions counts={responses.counts[item.id] ?? {}} onResolve={() => onResolve(item)} />;
}
if (!canReport({ … }).ok) return null;
return (
  <>
    {responseBlocker(profile.uid, item) ? null : <ResponseButtons item={item} responses={responses} />}
    <ReportButton userId={item.reporterId} name={item.reporterName} />
  </>
);
```

## S4: mixed UI and data logic (report form)

**Refactoring:** split `PhotoField` out, then extract the `useReportItemForm` hook.
**Commits:** `1f09068`, `5fde725`

Before:

```tsx
const [draft, setDraft] = useState<ItemDraft>({ … });
const [errors, setErrors] = useState<ItemErrors>({});
const [busy, setBusy] = useState(false);
const [error, setError] = useState<string | null>(null);
async function choose(source) { … }
async function submit() { … }
```

After:

```tsx
const { draft, errors, busy, saveError, update, choosePhoto, submit } = useReportItemForm(profile, kindParam);
```

AI matching (Step C) can now be added in `submit` without touching the layout.

## S5: long method with nested mapping (service)

**Refactoring:** extract function `toItemResponse`.
**Commit:** `f6d2e9c`

Before:

```ts
return onSnapshot(
  query(responses, where('reporterId', '==', uid)),
  (s) =>
    onData(
      s.docs
        .map((d) => {
          const x = d.data({ serverTimestamps: 'estimate' });
          return { id: d.id, type: x.type, … } satisfies ItemResponse;
        })
        .sort((a, b) => b.createdAt - a.createdAt),
    ),
  onError,
);
```

After:

```ts
const q = query(responses, where('reporterId', '==', uid));
return onSnapshot(q, (s) => onData(s.docs.map(toItemResponse).sort((a, b) => b.createdAt - a.createdAt)), onError);
```

## S6: duplicate time fallback (service)

**Refactoring:** extract function `createdAtMillis`.
**Commit:** `06db0d0`

Before, in two places:

```ts
createdAt: x.createdAt?.toMillis?.() ?? Date.now(),
```

After:

```ts
function createdAtMillis(data: DocumentData): number {
  return data.createdAt?.toMillis?.() ?? Date.now();
}
// in both mappers
createdAt: createdAtMillis(x),
```

## S7: duplicate response key (service and tab)

**Refactoring:** extract one shared rule, `responseKey`.
**Commit:** `e1ad403`

Before, in four places:

```ts
`${d.data().itemId}_${d.data().type}`   // service
`${item.id}_${type}`                    // tab, three times
```

After:

```ts
export function responseKey(itemId: string, type: ResponseType): string {
  return `${itemId}_${type}`;
}
```

## S8: one function doing two jobs (service)

**Refactoring:** extract the path, file type and record into pure functions in `rules/newItem.ts`.
**Commit:** `7ee6037`

Before:

```ts
const path = `items/${uid}/${Date.now()}.jpg`;
await uploadBytes(r, blob, { contentType: blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg' });
// …
await addDoc(items, {
  reporterId: reporter.uid,
  … 7 more fields …
  createdAt: serverTimestamp(),
});
```

After:

```ts
const path = itemPhotoPath(uid, Date.now());
await uploadBytes(r, blob, { contentType: photoContentType(blob.type) });
// …
await addDoc(items, { ...newItemRecord(reporter, item, photo), createdAt: serverTimestamp() });
```

## S9: hardcoded values (service and photo picker)

**Refactoring:** move the values to named constants in `features/items/constants.ts`.
**Commit:** `a0ed3b9`

Before:

```ts
query(items, where('status', '==', status), orderBy('createdAt', 'desc'), limit(100));
{ mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [4, 3] };
```

After:

```ts
query(items, where('status', '==', status), orderBy('createdAt', 'desc'), limit(ITEM_LIST_LIMIT));
{ mediaTypes: ['images'], quality: PHOTO_QUALITY, allowsEditing: true, aspect: PHOTO_ASPECT };
```

## S10: duplicate "valid kind" rule

**Refactoring:** extract function `isItemKind`.
**Commit:** `3971163`

Before:

```ts
if (d.kind !== 'lost' && d.kind !== 'found') …             // validateItem
kindParam === 'lost' || kindParam === 'found' ? kindParam : null   // form
```

After:

```ts
if (!isItemKind(d.kind)) …
isItemKind(kindParam) ? kindParam : null
```

## S11: role rule written in the UI

**Refactoring:** move the rule to `canReportItems`, next to the other item rules.
**Commit:** `a0736a4`

Before:

```ts
const allowed = profile.role === 'student' || profile.role === 'faculty';
```

After:

```ts
const allowed = canReportItems(profile.role);
```

## S12: duplicate "open the form" code

**Refactoring:** extract function `openReportForm`.
**Commit:** `0ebeb57`

Before, once for each button:

```tsx
onPress={() =>
  router.push({
    pathname: "/items/new",
    params: { kind: "lost" },
  })
}
```

After:

```tsx
onPress={() => openReportForm("lost")}
```

## S13: duplicate field error text

**Refactoring:** extract component `FieldError`.
**Commit:** `3d51f27`

Before:

```tsx
{errors.kind ? <AppText variant="caption" color="danger">{errors.kind}</AppText> : null}
```

After:

```tsx
<FieldError message={errors.kind} />
```

## S14: duplicate list loading between screens (not refactored)

The four list screens look alike but behave differently. For example, Retry on the Lost & Found tab clears the error at once, while on the responses screen the error stays until data arrives. One shared hook would change one of them, and this work must keep behaviour the same. Two of the screens are also outside Lost & Found.

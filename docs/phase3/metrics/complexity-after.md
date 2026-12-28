# Cyclomatic complexity per function

- Last commit that changed `src/`: `5fde725`
- Tool: ESLint 9.39.5, rule `complexity: ["warn", 0]`
- Made by: `node scripts/metrics/complexity.mjs docs/phase3/metrics/complexity-after.md`
- Test files are listed separately and are not in the summary.

## Summary

| Area | Functions | Total | Average | Highest | Above 5 | Above 10 |
|---|---:|---:|---:|---:|---:|---:|
| Lost & Found | 91 | 150 | 1.65 | 9 | 2 | 0 |
| Feed | 50 | 109 | 2.18 | 13 | 4 | 1 |
| **All** | 141 | 259 | 1.84 | 13 | 6 | 1 |

## By file

| File | Functions | Total | Average | Highest | Above 5 | Above 10 |
|---|---:|---:|---:|---:|---:|---:|
| `src/features/items/FieldError.tsx` | 1 | 2 | 2.00 | 2 | 0 | 0 |
| `src/features/items/ItemActions.tsx` | 7 | 15 | 2.14 | 6 | 1 | 0 |
| `src/features/items/ItemCard.tsx` | 1 | 5 | 5.00 | 5 | 0 | 0 |
| `src/features/items/ItemsHero.tsx` | 8 | 10 | 1.25 | 3 | 0 | 0 |
| `src/features/items/PhotoField.tsx` | 3 | 5 | 1.67 | 3 | 0 | 0 |
| `src/features/items/rules/claim.ts` | 6 | 15 | 2.50 | 4 | 0 | 0 |
| `src/features/items/rules/newItem.ts` | 3 | 4 | 1.33 | 2 | 0 | 0 |
| `src/features/items/rules/validateItem.ts` | 3 | 13 | 4.33 | 9 | 1 | 0 |
| `src/features/items/useItemList.ts` | 7 | 7 | 1.00 | 1 | 0 | 0 |
| `src/features/items/useItemResponses.ts` | 6 | 8 | 1.33 | 3 | 0 | 0 |
| `src/features/items/useReportItemForm.ts` | 5 | 10 | 2.00 | 3 | 0 | 0 |
| `src/features/items/useResolveItem.ts` | 3 | 5 | 1.67 | 3 | 0 | 0 |
| `src/services/items.ts` | 16 | 19 | 1.19 | 4 | 0 | 0 |
| `src/app/(app)/(tabs)/items.tsx` | 4 | 8 | 2.00 | 5 | 0 | 0 |
| `src/app/(app)/items/new.tsx` | 5 | 7 | 1.40 | 3 | 0 | 0 |
| `src/app/(app)/item-responses.tsx` | 13 | 17 | 1.31 | 4 | 0 | 0 |
| `src/app/(app)/(tabs)/index.tsx` | 26 | 55 | 2.12 | 10 | 2 | 0 |
| `src/services/posts.ts` | 14 | 21 | 1.50 | 5 | 0 | 0 |
| `src/features/posts/PostCard.tsx` | 1 | 2 | 2.00 | 2 | 0 | 0 |
| `src/features/posts/rules/interest.ts` | 3 | 6 | 2.00 | 3 | 0 | 0 |
| `src/features/posts/rules/phone.ts` | 4 | 6 | 1.50 | 2 | 0 | 0 |
| `src/features/posts/rules/validatePost.ts` | 1 | 13 | 13.00 | 13 | 1 | 1 |
| `src/features/posts/time.ts` | 1 | 6 | 6.00 | 6 | 1 | 0 |

## Every function, most complex first

| File | Line | Function | Complexity |
|---|---:|---|---:|
| `src/features/posts/rules/validatePost.ts` | 15 | Function 'validatePost' | 13 |
| `src/app/(app)/(tabs)/index.tsx` | 94 | Function 'footerFor' | 10 |
| `src/app/(app)/(tabs)/index.tsx` | 39 | Function 'FeedScreen' | 9 |
| `src/features/items/rules/validateItem.ts` | 28 | Function 'validateItem' | 9 |
| `src/features/items/ItemActions.tsx` | 20 | Function 'ItemActions' | 6 |
| `src/features/posts/time.ts` | 2 | Function 'timeAgo' | 6 |
| `src/app/(app)/(tabs)/items.tsx` | 22 | Function 'LostAndFoundScreen' | 5 |
| `src/features/items/ItemCard.tsx` | 9 | Function 'ItemCard' | 5 |
| `src/services/posts.ts` | 91 | Function 'toInterest' | 5 |
| `src/app/(app)/item-responses.tsx` | 14 | Function 'ItemResponsesScreen' | 4 |
| `src/features/items/rules/claim.ts` | 37 | Function 'countResponsesByItem' | 4 |
| `src/features/items/rules/claim.ts` | 46 | Function 'responseCountLabel' | 4 |
| `src/services/items.ts` | 27 | Function 'createdAtMillis' | 4 |
| `src/services/posts.ts` | 23 | Function 'toPost' | 4 |
| `src/app/(app)/(tabs)/index.tsx` | 53 | Arrow function | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 71 | Async function 'toggleInterest' | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 127 | Async function 'confirmDelete' | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 216 | Arrow function | 3 |
| `src/app/(app)/items/new.tsx` | 9 | Function 'ReportItemScreen' | 3 |
| `src/features/items/ItemActions.tsx` | 52 | Arrow function | 3 |
| `src/features/items/ItemsHero.tsx` | 11 | Function 'ItemsHero' | 3 |
| `src/features/items/PhotoField.tsx` | 8 | Function 'PhotoField' | 3 |
| `src/features/items/rules/claim.ts` | 21 | Function 'responseBlocker' | 3 |
| `src/features/items/useItemResponses.ts` | 22 | Async function 'toggle' | 3 |
| `src/features/items/useReportItemForm.ts` | 19 | Async function 'choosePhoto' | 3 |
| `src/features/items/useReportItemForm.ts` | 28 | Async function 'submit' | 3 |
| `src/features/items/useResolveItem.ts` | 13 | Async function 'confirm' | 3 |
| `src/features/posts/rules/interest.ts` | 9 | Function 'interestBlocker' | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 63 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 152 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 152 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 155 | Arrow function | 2 |
| `src/app/(app)/item-responses.tsx` | 55 | Arrow function | 2 |
| `src/features/items/FieldError.tsx` | 4 | Function 'FieldError' | 2 |
| `src/features/items/ItemActions.tsx` | 33 | Function 'OwnerActions' | 2 |
| `src/features/items/rules/claim.ts` | 28 | Function 'responseSentMessage' | 2 |
| `src/features/items/rules/newItem.ts` | 18 | Function 'photoContentType' | 2 |
| `src/features/items/rules/validateItem.ts` | 6 | Function 'isItemKind' | 2 |
| `src/features/items/rules/validateItem.ts` | 11 | Function 'canReportItems' | 2 |
| `src/features/items/useReportItemForm.ts` | 10 | Function 'useReportItemForm' | 2 |
| `src/features/posts/PostCard.tsx` | 9 | Function 'PostCard' | 2 |
| `src/features/posts/rules/interest.ts` | 15 | Function 'interestCountLabel' | 2 |
| `src/features/posts/rules/phone.ts` | 16 | Function 'containsPhoneNumber' | 2 |
| `src/features/posts/rules/phone.ts` | 21 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 54 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 60 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 103 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 121 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 141 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 143 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 147 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 158 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 159 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 190 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 202 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 205 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 215 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 226 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 274 | Arrow function | 1 |
| `src/app/(app)/(tabs)/index.tsx` | 287 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 36 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 41 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 78 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 21 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 24 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 28 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 34 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 34 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 40 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 49 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 50 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 51 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 78 | Arrow function | 1 |
| `src/app/(app)/item-responses.tsx` | 88 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 16 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 26 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 41 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 50 | Arrow function | 1 |
| `src/features/items/ItemActions.tsx` | 22 | Arrow function | 1 |
| `src/features/items/ItemActions.tsx` | 37 | Arrow function | 1 |
| `src/features/items/ItemActions.tsx` | 49 | Function 'ResponseButtons' | 1 |
| `src/features/items/ItemActions.tsx` | 62 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 8 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 12 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 22 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 23 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 24 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 28 | Arrow function | 1 |
| `src/features/items/ItemsHero.tsx` | 29 | Arrow function | 1 |
| `src/features/items/PhotoField.tsx` | 22 | Arrow function | 1 |
| `src/features/items/PhotoField.tsx` | 23 | Arrow function | 1 |
| `src/features/items/rules/claim.ts` | 6 | Function 'responseId' | 1 |
| `src/features/items/rules/claim.ts` | 11 | Function 'responseKey' | 1 |
| `src/features/items/rules/newItem.ts` | 13 | Function 'itemPhotoPath' | 1 |
| `src/features/items/rules/newItem.ts` | 23 | Function 'newItemRecord' | 1 |
| `src/features/items/useItemList.ts` | 7 | Function 'useItemList' | 1 |
| `src/features/items/useItemList.ts` | 14 | Arrow function | 1 |
| `src/features/items/useItemList.ts` | 17 | Arrow function | 1 |
| `src/features/items/useItemList.ts` | 21 | Arrow function | 1 |
| `src/features/items/useItemList.ts` | 26 | Function 'changeStatus' | 1 |
| `src/features/items/useItemList.ts` | 31 | Function 'retry' | 1 |
| `src/features/items/useItemList.ts` | 33 | Arrow function | 1 |
| `src/features/items/useItemResponses.ts` | 9 | Arrow function | 1 |
| `src/features/items/useItemResponses.ts` | 12 | Function 'useItemResponses' | 1 |
| `src/features/items/useItemResponses.ts` | 18 | Arrow function | 1 |
| `src/features/items/useItemResponses.ts` | 19 | Arrow function | 1 |
| `src/features/items/useItemResponses.ts` | 19 | Arrow function | 1 |
| `src/features/items/useReportItemForm.ts` | 17 | Arrow function | 1 |
| `src/features/items/useReportItemForm.ts` | 17 | Arrow function | 1 |
| `src/features/items/useResolveItem.ts` | 8 | Function 'useResolveItem' | 1 |
| `src/features/items/useResolveItem.ts` | 27 | Method 'cancel' | 1 |
| `src/features/posts/rules/interest.ts` | 4 | Function 'interestId' | 1 |
| `src/features/posts/rules/phone.ts` | 12 | Function 'isPhone' | 1 |
| `src/features/posts/rules/phone.ts` | 20 | Function 'redactPhoneNumbers' | 1 |
| `src/services/items.ts` | 31 | Function 'toItem' | 1 |
| `src/services/items.ts` | 47 | Function 'subscribeToItems' | 1 |
| `src/services/items.ts` | 49 | Arrow function | 1 |
| `src/services/items.ts` | 52 | Async function 'uploadPhoto' | 1 |
| `src/services/items.ts` | 60 | Async function 'reportItem' | 1 |
| `src/services/items.ts` | 66 | Async function 'markItemResolved' | 1 |
| `src/services/items.ts` | 74 | Function 'toItemResponse' | 1 |
| `src/services/items.ts` | 90 | Async function 'respondToItem' | 1 |
| `src/services/items.ts` | 104 | Async function 'withdrawItemResponse' | 1 |
| `src/services/items.ts` | 109 | Function 'subscribeToMyItemResponses' | 1 |
| `src/services/items.ts` | 112 | Arrow function | 1 |
| `src/services/items.ts` | 112 | Arrow function | 1 |
| `src/services/items.ts` | 118 | Function 'subscribeToResponsesForReporter' | 1 |
| `src/services/items.ts` | 120 | Arrow function | 1 |
| `src/services/items.ts` | 120 | Arrow function | 1 |
| `src/services/posts.ts` | 39 | Function 'subscribeToFeed' | 1 |
| `src/services/posts.ts` | 41 | Arrow function | 1 |
| `src/services/posts.ts` | 50 | Async function 'createPost' | 1 |
| `src/services/posts.ts` | 62 | Async function 'deletePost' | 1 |
| `src/services/posts.ts` | 70 | Async function 'expressInterest' | 1 |
| `src/services/posts.ts` | 87 | Async function 'withdrawInterest' | 1 |
| `src/services/posts.ts` | 108 | Function 'subscribeToMyInterests' | 1 |
| `src/services/posts.ts` | 111 | Arrow function | 1 |
| `src/services/posts.ts` | 111 | Arrow function | 1 |
| `src/services/posts.ts` | 117 | Function 'subscribeToInterestsForAuthor' | 1 |
| `src/services/posts.ts` | 120 | Arrow function | 1 |
| `src/services/posts.ts` | 120 | Arrow function | 1 |

## Test files

| File | Line | Function | Complexity |
|---|---:|---|---:|
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 156 | Arrow function | 6 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 170 | Arrow function | 3 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 182 | Function 'hasTextParent' | 3 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 189 | Async function 'press' | 3 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 135 | Async arrow function | 2 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 177 | Function 'texts' | 2 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 179 | Arrow function | 2 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 186 | Arrow function | 2 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 188 | Arrow function | 2 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 195 | Arrow function | 2 |
| `src/features/items/__tests__/claim.test.ts` | 3 | Arrow function | 1 |
| `src/features/items/__tests__/claim.test.ts` | 4 | Arrow function | 1 |
| `src/features/items/__tests__/claim.test.ts` | 10 | Arrow function | 1 |
| `src/features/items/__tests__/claim.test.ts` | 15 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 41 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 42 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 43 | Method 'collection' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 44 | Method 'doc' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 44 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 45 | Method 'query' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 46 | Method 'where' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 47 | Method 'orderBy' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 48 | Method 'limit' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 49 | Method 'serverTimestamp' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 50 | Method 'addDoc' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 51 | Method 'setDoc' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 52 | Method 'updateDoc' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 53 | Method 'deleteDoc' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 54 | Method 'onSnapshot' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 59 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 60 | Method 'ref' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 61 | Method 'uploadBytes' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 62 | Method 'getDownloadURL' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 64 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 65 | Method 'push' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 65 | Method 'back' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 65 | Method 'canGoBack' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 66 | Method 'useLocalSearchParams' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 68 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 74 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 76 | Method 'useSafeAreaInsets' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 78 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 78 | Method 'useProfile' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 79 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 79 | Method 'Icon' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 89 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 89 | Method 'data' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 90 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 91 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 91 | Method 'toMillis' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 102 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 108 | Function 'resetFakes' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 125 | Function 'photoOfType' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 126 | Async method 'blob' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 130 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 134 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 143 | Async function 'show' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 144 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 148 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 154 | Function 'rendered' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 157 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 159 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 163 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 169 | Function 'listener' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 173 | Async function 'emit' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 174 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 188 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 192 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 194 | Async function 'type' | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 196 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 201 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 217 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 222 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 225 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 251 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 256 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 265 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 267 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 273 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 285 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 286 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 291 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 297 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 303 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 307 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 322 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 329 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 335 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 345 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 346 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 356 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 362 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 368 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 377 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 385 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 387 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 397 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 409 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 423 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 431 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 452 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 453 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 461 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 474 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 486 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 492 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 499 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 509 | Arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 510 | Async arrow function | 1 |
| `src/features/items/__tests__/lostfound.characterization.test.tsx` | 513 | Async arrow function | 1 |
| `src/features/items/__tests__/validateItem.test.ts` | 5 | Arrow function | 1 |
| `src/features/items/__tests__/validateItem.test.ts` | 6 | Arrow function | 1 |
| `src/features/items/__tests__/validateItem.test.ts` | 7 | Arrow function | 1 |
| `src/features/items/__tests__/validateItem.test.ts` | 15 | Arrow function | 1 |
| `src/features/posts/__tests__/interest.test.ts` | 3 | Arrow function | 1 |
| `src/features/posts/__tests__/interest.test.ts` | 4 | Arrow function | 1 |
| `src/features/posts/__tests__/interest.test.ts` | 7 | Arrow function | 1 |
| `src/features/posts/__tests__/interest.test.ts` | 13 | Arrow function | 1 |
| `src/features/posts/__tests__/phone.test.ts` | 3 | Arrow function | 1 |
| `src/features/posts/__tests__/phone.test.ts` | 13 | Arrow function | 1 |
| `src/features/posts/__tests__/phone.test.ts` | 20 | Arrow function | 1 |
| `src/features/posts/__tests__/phone.test.ts` | 26 | Arrow function | 1 |
| `src/features/posts/__tests__/validatePost.test.ts` | 5 | Arrow function | 1 |
| `src/features/posts/__tests__/validatePost.test.ts` | 6 | Arrow function | 1 |
| `src/features/posts/__tests__/validatePost.test.ts` | 7 | Arrow function | 1 |
| `src/features/posts/__tests__/validatePost.test.ts` | 14 | Arrow function | 1 |
| `src/features/posts/__tests__/validatePost.test.ts` | 18 | Arrow function | 1 |

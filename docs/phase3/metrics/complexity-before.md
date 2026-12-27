# Cyclomatic complexity per function

- Last commit that changed `src/`: `d08fb19`
- Tool: ESLint 9.39.5, rule `complexity: ["warn", 0]`
- Made by: `node scripts/metrics/complexity.mjs docs/phase3/metrics/complexity-before.md`
- Test files are listed separately and are not in the summary.

## Summary

| Area | Functions | Total | Average | Highest | Above 5 | Above 10 |
|---|---:|---:|---:|---:|---:|---:|
| Lost & Found | 71 | 138 | 1.94 | 10 | 5 | 0 |
| Feed | 50 | 109 | 2.18 | 13 | 4 | 1 |
| **All** | 121 | 247 | 2.04 | 13 | 9 | 1 |

## By file

| File | Functions | Total | Average | Highest | Above 5 | Above 10 |
|---|---:|---:|---:|---:|---:|---:|
| `src/features/items/ItemCard.tsx` | 1 | 5 | 5.00 | 5 | 0 | 0 |
| `src/features/items/rules/claim.ts` | 3 | 8 | 2.67 | 4 | 0 | 0 |
| `src/features/items/rules/validateItem.ts` | 1 | 10 | 10.00 | 10 | 1 | 0 |
| `src/services/items.ts` | 15 | 23 | 1.53 | 4 | 0 | 0 |
| `src/app/(app)/(tabs)/items.tsx` | 28 | 52 | 1.86 | 8 | 3 | 0 |
| `src/app/(app)/items/new.tsx` | 10 | 23 | 2.30 | 10 | 1 | 0 |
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
| `src/app/(app)/items/new.tsx` | 12 | Function 'ReportItemScreen' | 10 |
| `src/features/items/rules/validateItem.ts` | 18 | Function 'validateItem' | 10 |
| `src/app/(app)/(tabs)/index.tsx` | 39 | Function 'FeedScreen' | 9 |
| `src/app/(app)/(tabs)/items.tsx` | 212 | Arrow function | 8 |
| `src/app/(app)/(tabs)/items.tsx` | 39 | Function 'LostAndFoundScreen' | 7 |
| `src/app/(app)/(tabs)/items.tsx` | 234 | Arrow function | 6 |
| `src/features/posts/time.ts` | 2 | Function 'timeAgo' | 6 |
| `src/features/items/ItemCard.tsx` | 9 | Function 'ItemCard' | 5 |
| `src/services/posts.ts` | 91 | Function 'toInterest' | 5 |
| `src/app/(app)/(tabs)/items.tsx` | 78 | Async function 'toggleResponse' | 4 |
| `src/app/(app)/item-responses.tsx` | 14 | Function 'ItemResponsesScreen' | 4 |
| `src/features/items/rules/claim.ts` | 22 | Function 'responseCountLabel' | 4 |
| `src/services/items.ts` | 23 | Function 'toItem' | 4 |
| `src/services/items.ts` | 113 | Arrow function | 4 |
| `src/services/posts.ts` | 23 | Function 'toPost' | 4 |
| `src/app/(app)/(tabs)/index.tsx` | 53 | Arrow function | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 71 | Async function 'toggleInterest' | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 127 | Async function 'confirmDelete' | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 216 | Arrow function | 3 |
| `src/app/(app)/(tabs)/items.tsx` | 121 | Async function 'resolve' | 3 |
| `src/app/(app)/items/new.tsx` | 22 | Async function 'choose' | 3 |
| `src/app/(app)/items/new.tsx` | 31 | Async function 'submit' | 3 |
| `src/features/items/rules/claim.ts` | 16 | Function 'responseBlocker' | 3 |
| `src/features/posts/rules/interest.ts` | 9 | Function 'interestBlocker' | 3 |
| `src/services/items.ts` | 44 | Async function 'uploadPhoto' | 3 |
| `src/app/(app)/(tabs)/index.tsx` | 63 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 152 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 152 | Arrow function | 2 |
| `src/app/(app)/(tabs)/index.tsx` | 155 | Arrow function | 2 |
| `src/app/(app)/(tabs)/items.tsx` | 65 | Arrow function | 2 |
| `src/app/(app)/item-responses.tsx` | 55 | Arrow function | 2 |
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
| `src/app/(app)/(tabs)/items.tsx` | 55 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 55 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 59 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 62 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 73 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 108 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 111 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 115 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 140 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 142 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 151 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 167 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 172 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 178 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 190 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 202 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 220 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 227 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 260 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 301 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 309 | Arrow function | 1 |
| `src/app/(app)/(tabs)/items.tsx` | 327 | Arrow function | 1 |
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
| `src/app/(app)/items/new.tsx` | 25 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 49 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 59 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 78 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 79 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 88 | Arrow function | 1 |
| `src/app/(app)/items/new.tsx` | 97 | Arrow function | 1 |
| `src/features/items/rules/claim.ts` | 6 | Function 'responseId' | 1 |
| `src/features/posts/rules/interest.ts` | 4 | Function 'interestId' | 1 |
| `src/features/posts/rules/phone.ts` | 12 | Function 'isPhone' | 1 |
| `src/features/posts/rules/phone.ts` | 20 | Function 'redactPhoneNumbers' | 1 |
| `src/services/items.ts` | 39 | Function 'subscribeToItems' | 1 |
| `src/services/items.ts` | 41 | Arrow function | 1 |
| `src/services/items.ts` | 52 | Async function 'reportItem' | 1 |
| `src/services/items.ts` | 71 | Async function 'markItemResolved' | 1 |
| `src/services/items.ts` | 79 | Async function 'respondToItem' | 1 |
| `src/services/items.ts` | 93 | Async function 'withdrawItemResponse' | 1 |
| `src/services/items.ts` | 98 | Function 'subscribeToMyItemResponses' | 1 |
| `src/services/items.ts` | 101 | Arrow function | 1 |
| `src/services/items.ts` | 101 | Arrow function | 1 |
| `src/services/items.ts` | 107 | Function 'subscribeToResponsesForReporter' | 1 |
| `src/services/items.ts` | 110 | Arrow function | 1 |
| `src/services/items.ts` | 128 | Arrow function | 1 |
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
| `src/features/items/__tests__/claim.test.ts` | 3 | Arrow function | 1 |
| `src/features/items/__tests__/claim.test.ts` | 4 | Arrow function | 1 |
| `src/features/items/__tests__/claim.test.ts` | 10 | Arrow function | 1 |
| `src/features/items/__tests__/claim.test.ts` | 15 | Arrow function | 1 |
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

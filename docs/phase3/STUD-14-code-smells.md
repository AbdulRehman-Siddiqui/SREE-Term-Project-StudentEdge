# STUD-14: code smells in Lost & Found

Found by reading the feature at commit `9d9ca63`, before any refactoring. Line numbers refer to that commit. Complexity figures come from [metrics/complexity-before.md](metrics/complexity-before.md).

The feature works correctly. These are maintainability problems, not bugs.

Short names used below:

| Short name | File |
|---|---|
| tab | `src/app/(app)/(tabs)/items.tsx` |
| form | `src/app/(app)/items/new.tsx` |
| responses screen | `src/app/(app)/item-responses.tsx` |
| service | `src/services/items.ts` |
| picker | `src/services/photos.ts` |
| rules | `src/features/items/rules/` |

| # | Smell | File and lines | What it is | Why it matters |
|---|---|---|---|---|
| S1 | Large component, long method | tab 39–331 | `LostAndFoundScreen` is one 293-line function with 9 state variables, 3 subscriptions, 2 save actions and all the layout. It is the largest file in the app. | Any change means reading the whole screen, and unrelated parts can break each other. AI matching (Step C) would make it longer still. |
| S2 | Mixed UI and data logic | tab 54–119 | The screen subscribes to data, counts responses with a nested `reduce`, and handles load errors, next to the layout. | The data logic can't be reused or tested without rendering the screen. |
| S3 | Deeply nested conditional JSX | tab 212–273 | The list row decides owner or visitor, response state, and button colour and icon with nested `? :` up to 3 levels. It has the highest complexity in the tab (8, and 6 for the inner function). | It's hard to see which buttons a person gets, and easy to break when adding one. |
| S4 | Mixed UI and data logic, long method | form 12–109 | `ReportItemScreen` (98 lines, complexity 10) holds the draft, validation, upload, error handling, photo field and layout. | Saving an item is where AI matching must be added, and it is tied to the layout. |
| S5 | Long method, nested mapping | service 107–132 | `subscribeToResponsesForReporter` builds the query, maps 10 fields and sorts, all nested inside one call. | `toItem` already shows a clearer pattern in the same file. The mapping is hidden inside a callback. |
| S6 | Duplicate code: time fallback | service 34, 125 | `x.createdAt?.toMillis?.() ?? Date.now()` is written twice. | It handles records the server has not timed yet. A fix in one place could miss the other. |
| S7 | Duplicate code: response key | service 101, tab 79, 235, 258 | The `{itemId}_{type}` key is built by hand in 4 places in 2 files. | The service and the screen must agree exactly. If one changes, "undo" silently stops working, and TypeScript can't notice. |
| S8 | Long method: one function does two jobs | service 44–68 | `uploadPhoto` works out the path and file type inside the network call, and `reportItem` builds the record inside the database call. | The storage path and record are rules that the security rules depend on, but they can't be tested without faking Firebase. |
| S9 | Hardcoded values | service 21, 40, 46, 48, 72, 77; picker 11 | The collection names, list limit (100), photo folder, default file type, and photo quality and crop are typed into the code. The collection name `'items'` is written twice. | The meaning isn't stated, and changing one means searching for it. The feed already uses a named `FEED_LIMIT`. |
| S10 | Duplicate rule: valid kind | rules/validateItem.ts 22, form 16 | "Is this `lost` or `found`?" is checked in two places. | Adding a kind would need both changed. |
| S11 | Hardcoded rule in the UI | form 20 | Which roles may report an item is written in the screen. | It is a business rule, and the same rule is in `firestore.rules`. It belongs with the other item rules. |
| S12 | Duplicate code: open the form | tab 190–195, 202–207 | Two buttons differ only by kind but repeat the whole block. | Changes must be made twice. |
| S13 | Duplicate code: field error text | form 65, 81 | The same "show the red message if there is one" line is written twice. | Small, but it adds branches to an already complex function. |
| S14 | Duplicate code between screens | tab 107–119, 135–146; responses screen 16–35 | Both screens repeat the list, error, retry and loading steps. The feed and Interested students screens do too. | The same pattern is maintained in 4 places. |

Every smell except S14 is refactored in this branch. [STUD-14-refactoring.md](STUD-14-refactoring.md) explains why S14 is left.

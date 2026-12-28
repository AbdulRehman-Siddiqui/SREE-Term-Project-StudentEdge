# Phase 3 metrics

Baseline measurements taken before the Phase 3 changes (STUD-13). Run every command from the project root, in Git Bash, after `npm install`.

| File | Content |
|---|---|
| `cloc-v1.0.txt` | Lines of code at the `v1.0` tag |
| `cloc-main-before.txt` | Lines of code on `main` before Phase 3 (`4cae7e4`) |
| `complexity-before.md` | Complexity of every Lost & Found and feed function before the refactor |

## Baseline

| Lines of code (no blanks or comments) | v1.0 | main before Phase 3 |
|---|---:|---:|
| `src/` | 4691 | 6865 |
| `functions/src/` | 278 | 298 |
| `ai-service/` | not in v1.0 | 350 |
| **Total** | **4969** | **7513** |

| Complexity | Functions | Average | Highest | Above 10 |
|---|---:|---:|---:|---:|
| Lost & Found | 71 | 1.94 | 10 | 0 |
| Feed | 50 | 2.18 | 13 | 1 |

These numbers include unit tests in the lines of code, but not in the complexity table.

## Re-run cloc

`npx` downloads cloc 2.12.0 the first time. It needs Perl, which Git Bash already includes. cloc is not a project dependency.

Each version is measured in a temporary worktree. That way only committed files are counted, not `.env`, `ai-service/.venv` or build output, and your own checkout is not touched.

For `v1.0`, which has no `ai-service/`:

```bash
git worktree add --detach ../metrics-v1 v1.0
(cd ../metrics-v1 && npx --yes cloc@2.12.0-cloc --quiet --by-file-by-lang functions/src src)
git worktree remove ../metrics-v1
```

For the current `main`:

```bash
git worktree add --detach ../metrics-main main
(cd ../metrics-main && npx --yes cloc@2.12.0-cloc --quiet --by-file-by-lang ai-service functions/src src)
git worktree remove ../metrics-main
```

To repeat the "before" measurement exactly, use `4cae7e4` in place of `main`. To save a result, add `> "$OLDPWD/docs/phase3/metrics/<name>.txt"` inside the brackets, after the cloc command. The saved files also start with the version and command used. The `T=` time and speed on cloc's first line change on every run; the counts do not.

## Re-run complexity

```bash
node scripts/metrics/complexity.mjs docs/phase3/metrics/complexity-after.md
```

Use a new file name, so `complexity-before.md` is kept for comparison. The script measures the files as they are in your checkout.

The script runs the project's ESLint with `complexity: ["warn", 0]`. The limit of 0 makes ESLint report every function, because the lowest possible score is 1. The normal `npm run lint` does not use this rule.

To check the script against plain ESLint, count the warnings. The number must equal the functions plus the test functions that the script prints:

```bash
npx eslint --rule 'complexity: ["warn", 0]' src/features/items src/services/items.ts 'src/app/(app)/(tabs)/items.tsx' 'src/app/(app)/items/new.tsx' 'src/app/(app)/item-responses.tsx' 'src/app/(app)/(tabs)/index.tsx' src/services/posts.ts src/features/posts | grep -c 'has a complexity of'
```

## Reading the numbers

- **Complexity** counts the paths through one function: 1, plus 1 for each `if`, loop, `case`, `? :`, `&&`, `||`, `??`, `?.` and default value.
- **Nested functions are counted separately.** A long screen can therefore score low, because its work is split over many small callbacks. Compare the lines of code as well.
- **Splitting a function** lowers the average and highest score, but can raise the number of functions and the total.
- **New files:** the script measures `src/features/items` and `src/features/posts` as whole folders. Code moved anywhere else must be added to `TARGETS` in the script, or it will seem to disappear.

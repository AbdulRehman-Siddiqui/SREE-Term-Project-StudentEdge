// Per-function cyclomatic complexity, measured with ESLint's own `complexity` rule.
// Usage: node scripts/metrics/complexity.mjs <output.md>
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { ESLint } from 'eslint';

// Keep this list the same for every run, so results can be compared.
// A folder is measured whole, so files added to it later are counted too.
const TARGETS = [
  ['Lost & Found', 'src/features/items'],
  ['Lost & Found', 'src/services/items.ts'],
  ['Lost & Found', 'src/app/(app)/(tabs)/items.tsx'],
  ['Lost & Found', 'src/app/(app)/items/new.tsx'],
  ['Lost & Found', 'src/app/(app)/item-responses.tsx'],
  ['Feed', 'src/app/(app)/(tabs)/index.tsx'],
  ['Feed', 'src/services/posts.ts'],
  ['Feed', 'src/features/posts'],
];

const output = process.argv[2];
if (!output) {
  console.error('Usage: node scripts/metrics/complexity.mjs <output.md>');
  process.exit(1);
}

const eslint = new ESLint({
  // The limit is 0 and every function scores at least 1, so all are reported.
  overrideConfig: { rules: { complexity: ['warn', 0] } },
  // "(app)" and "(tabs)" are real folder names, not glob patterns.
  globInputPaths: false,
});

const rows = [];
for (const [area, target] of TARGETS) {
  for (const result of await eslint.lintFiles([target])) {
    const file = path.relative(process.cwd(), result.filePath).replaceAll('\\', '/');
    for (const message of result.messages) {
      if (message.fatal) throw new Error(`${file}: ${message.message}`);
      if (message.ruleId !== 'complexity') continue;
      const match = message.message.match(/^(.*) has a complexity of (\d+)\./);
      if (!match) throw new Error(`Unexpected ESLint message: ${message.message}`);
      rows.push({
        area,
        file,
        line: message.line,
        name: match[1],
        complexity: Number(match[2]),
        test: file.includes('/__tests__/'),
      });
    }
  }
}

const production = rows.filter((row) => !row.test);
const tests = rows.filter((row) => row.test);
const sum = (list) => list.reduce((total, row) => total + row.complexity, 0);
const max = (list) => Math.max(0, ...list.map((row) => row.complexity));
const average = (list) => (list.length ? (sum(list) / list.length).toFixed(2) : '0');
const over = (list, limit) => list.filter((row) => row.complexity > limit).length;

const summaryRow = (label, list) =>
  `| ${label} | ${list.length} | ${sum(list)} | ${average(list)} | ${max(list)} | ${over(list, 5)} | ${over(list, 10)} |`;
const table = (list) => [
  '| File | Line | Function | Complexity |',
  '|---|---:|---|---:|',
  ...[...list]
    .sort((a, b) => b.complexity - a.complexity || a.file.localeCompare(b.file) || a.line - b.line)
    .map((row) => `| \`${row.file}\` | ${row.line} | ${row.name} | ${row.complexity} |`),
];
const areas = [...new Set(production.map((row) => row.area))];
const files = [...new Set(production.map((row) => row.file))];
const commit = execSync('git log -1 --format=%h -- src', { encoding: 'utf8' }).trim();
const dirty = execSync('git status --porcelain -- src', { encoding: 'utf8' }).trim() !== '';

const lines = [
  '# Cyclomatic complexity per function',
  '',
  `- Last commit that changed \`src/\`: \`${commit}\`${dirty ? ' (plus uncommitted changes)' : ''}`,
  `- Tool: ESLint ${ESLint.version}, rule \`complexity: ["warn", 0]\``,
  `- Made by: \`node scripts/metrics/complexity.mjs ${output.replaceAll('\\', '/')}\``,
  '- Test files are listed separately and are not in the summary.',
  '',
  '## Summary',
  '',
  '| Area | Functions | Total | Average | Highest | Above 5 | Above 10 |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...areas.map((area) => summaryRow(area, production.filter((row) => row.area === area))),
  summaryRow('**All**', production),
  '',
  '## By file',
  '',
  '| File | Functions | Total | Average | Highest | Above 5 | Above 10 |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...files.map((file) => summaryRow(`\`${file}\``, production.filter((row) => row.file === file))),
  '',
  '## Every function, most complex first',
  '',
  ...table(production),
  '',
  '## Test files',
  '',
  ...table(tests),
  '',
];
writeFileSync(output, lines.join('\n'));
console.log(`${production.length} functions (+${tests.length} in tests) written to ${output}`);

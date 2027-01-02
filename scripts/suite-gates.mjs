/**
 * Entry point for the G1 static suite gate.
 * Scans the TypeScript suite and documentation for rules that must remain
 * satisfied, then exits non-zero when any issue is found.
 */
import path from 'path';
import { fileURLToPath } from 'url';
import { countDocumentationIssues, scanSuite } from './suite-rules.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const issues = [...scanSuite(root), ...countDocumentationIssues(root)];

if (issues.length === 0) {
    process.stdout.write('G1 static suite rules: PASS\n');
    process.exit(0);
}

process.stdout.write('G1 static suite rules: FAIL\n');
for (const issue of issues) {
    process.stdout.write(`- ${issue}\n`);
}
process.exit(1);

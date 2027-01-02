/**
 * Summarizes pass, failure, skip, and flake metrics from Playwright's JSON
 * report and fails the quality gate when any test is flaky.
 */
import fs from 'fs';

const file = process.env.PW_JSON_REPORT || 'test-results/results.json';

if (!fs.existsSync(file)) {
    console.log(`No Playwright JSON report at ${file}. Run npm test first.`);
    process.exit(process.env.CI ? 1 : 0);
}

const report = JSON.parse(fs.readFileSync(file, 'utf8'));
const stats = report.stats ?? {};
const expected = stats.expected ?? 0;
const unexpected = stats.unexpected ?? 0;
const flaky = stats.flaky ?? 0;
const skipped = stats.skipped ?? 0;
const total = expected + unexpected + flaky + skipped;
const flakeRate = total === 0 ? 0 : (flaky / total) * 100;
const passRate = total === 0 ? 0 : (expected / total) * 100;

console.log('# Quality snapshot');
console.log(`Report: ${file}`);
console.log(`Passed: ${expected}`);
console.log(`Failed: ${unexpected}`);
console.log(`Flaky: ${flaky}`);
console.log(`Skipped: ${skipped}`);
console.log(`Pass rate: ${passRate.toFixed(1)}%`);
console.log(`Flake rate: ${flakeRate.toFixed(1)}%`);
console.log('Defect escape rate is not in this report. Record a production defect only when a person confirms the suite should have caught it.');
console.log('Target: flake rate stays at 0% on the TypeScript suite. UI stays on one worker because the shopper cart is shared.');

if (flaky > 0) {
    console.log('Flake rate is above 0%. A pass on retry still counts as a flake.');
    process.exit(1);
}

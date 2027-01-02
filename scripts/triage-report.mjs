/**
 * Converts a Playwright JSON report into a concise failure-triage report.
 * It identifies unexpected/flaky tests and applies basic environment,
 * shared-cart, and defect-candidate classifications.
 */
import fs from 'fs';

const file = process.env.PW_JSON_REPORT || 'test-results/results.json';

if (!fs.existsSync(file)) {
    console.log(`No Playwright JSON report at ${file}. Run npm test first.`);
    process.exit(0);
}

const report = JSON.parse(fs.readFileSync(file, 'utf8'));

/** Recursively collects test rows and their latest error from a report suite. */
function walk(suite, rows) {
    for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
            const results = test.results ?? [];
            const last = results.at(-1);
            const error = [...results].reverse().map(result => result.error?.message).find(Boolean);
            const title = spec.title;
            rows.push({
                title,
                project: test.projectName ?? '',
                status: test.status ?? last?.status ?? 'unknown',
                retries: Math.max(results.length - 1, 0),
                error: error?.split('\n').find(line => line.trim()) ?? '',
            });
        }
    }
    for (const child of suite.suites ?? []) {
        walk(child, rows);
    }
    return rows;
}

const rows = (report.suites ?? []).flatMap(suite => walk(suite, []));
const unexpected = rows.filter(row => row.status === 'unexpected');
const flaky = rows.filter(row => row.status === 'flaky');

console.log(`# Failure triage`);
console.log(`Report: ${file}`);
console.log(`Unexpected: ${unexpected.length}. Flaky: ${flaky.length}. Total tests: ${rows.length}.`);
console.log('');

/** Applies a preliminary failure classification to a test row. */
function classify(row) {
    const message = row.error.toLowerCase();
    if (row.status === 'flaky') {
        return 'flake — failed and then passed on retry. Do not treat this as a product defect until it reproduces without a retry.';
    }
    if (message.includes('net::') || message.includes('econnrefused') || message.includes('enotfound') || message.includes('timeout') && message.includes('navigation')) {
        return 'environment — the site or network did not respond. Re-run once before filing a defect.';
    }
    if (row.project === 'ui' && (message.includes('cart') || message.includes('product'))) {
        return 'known risk — the UI project must stay on one worker. Parallel sessions for the same shopper empty the shared server cart.';
    }
    return 'defect candidate — the last result failed for a reason other than a retry pass or a connection error. A person confirms before anyone files it.';
}

for (const row of [...unexpected, ...flaky]) {
    console.log(`## ${row.title}`);
    console.log(`- Project: ${row.project || 'unknown'}`);
    console.log(`- Status: ${row.status}`);
    console.log(`- Retries: ${row.retries}`);
    console.log(`- Classification: ${classify(row)}`);
    if (row.error) {
        console.log(`- First error line: ${row.error}`);
    }
    console.log('');
}

if (unexpected.length === 0 && flaky.length === 0) {
    console.log('No unexpected or flaky tests in this report.');
}

/**
 * Shared rules used by suite gates and agent-platform validation.
 * This module checks test structure and verifies that documented test counts
 * match the specs currently present in the repository.
 */
import fs from 'fs';
import path from 'path';

const uiSpec = /[/\\]tests[/\\]ui[/\\].*\.spec\.ts$/;
const anySpec = /[/\\]tests[/\\].*\.spec\.ts$/;
const pageClass = /[/\\]src[/\\]pages[/\\](?!repository[/\\]).*\.page\.ts$/;
const watched = /[/\\](src|tests)[/\\].*\.ts$/;

export function issuesInFile(file, text) {
    if (!watched.test(file)) {
        return [];
    }
    const issues = [];
    if (/waitForTimeout\s*\(/.test(text)) {
        issues.push(`${file}: remove waitForTimeout. Wait for a locator or a response.`);
    }
    if (/\b(test|it)\.only\s*\(/.test(text)) {
        issues.push(`${file}: remove test.only before the suite is shared.`);
    }
    if (/\b(test|it)\.(fixme|skip)\s*\(/.test(text)) {
        issues.push(`${file}: remove test.fixme/test.skip. A test must not be hidden from the suite.`);
    }
    if (anySpec.test(file) && /password\s*[:=]\s*['"][^'"]+['"]/.test(text)) {
        issues.push(`${file}: do not hardcode a password. Use shopper from src/data/shopper.ts.`);
    }
    if (uiSpec.test(file) && /\b(getByRole|getByText|getByLabel|getByPlaceholder|getByTestId|page\.locator|\.locator\()\b/.test(text)) {
        issues.push(`${file}: UI specs must not contain selectors. Add them under src/pages/repository and call a page action.`);
    }
    if (pageClass.test(file) && /\bexpect\s*\(/.test(text)) {
        issues.push(`${file}: page objects must not assert. Return the value and assert in the spec.`);
    }
    return issues;
}

/** Counts test declarations in each Playwright project. */
function countTestCalls(text) {
    return [...text.matchAll(/\btest\s*\(/g)].length;
}

/** Returns the current UI and API test counts. */
export function countProjectTests(root) {
    const counts = { ui: 0, api: 0 };
    for (const project of Object.keys(counts)) {
        const dir = path.join(root, 'tests', project);
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (!entry.isFile() || !entry.name.endsWith('.spec.ts')) {
                continue;
            }
            counts[project] += countTestCalls(fs.readFileSync(path.join(dir, entry.name), 'utf8'));
        }
    }
    return counts;
}

/** Adds a documentation mismatch when an actual count differs from expected. */
function expectCount(issues, file, label, actual, expected) {
    if (actual !== expected) {
        issues.push(`${file}: ${label} documents ${expected}, but the suite contains ${actual}.`);
    }
}

/** Checks README and framework documentation against the real suite counts. */
export function countDocumentationIssues(root) {
    const issues = [];
    const counts = countProjectTests(root);
    const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

    const readme = read('README.md');
    expectCount(issues, 'README.md', 'UI test count',
        counts.ui, Number(readme.match(/\|\s*UI tests\s*\|\s*(\d+)/)?.[1]));
    expectCount(issues, 'README.md', 'API test count',
        counts.api, Number(readme.match(/\|\s*API tests\s*\|\s*(\d+)/)?.[1]));

    for (const relative of ['docs/lets-shop-framework.md', 'docs/lets-shop-test-development.md']) {
        const text = read(relative);
        expectCount(issues, relative, 'UI test count',
            counts.ui, Number(text.match(/\|\s*UI tests\s*\|\s*(\d+)/)?.[1]));
        expectCount(issues, relative, 'API test count',
            counts.api, Number(text.match(/\|\s*API tests\s*\|\s*(\d+)/)?.[1]));
    }

    const context = read('docs/qa-project-context.md');
    const contextUi = Number(context.match(/\*\*Count:\*\*\s*(\d+)\s*tests[\s\S]*?### API/)?.[1]);
    const contextApi = Number(context.match(/### API[\s\S]*?\*\*Count:\*\*\s*(\d+)\s*tests/)?.[1]);
    expectCount(issues, 'docs/qa-project-context.md', 'UI test count', counts.ui, contextUi);
    expectCount(issues, 'docs/qa-project-context.md', 'API test count', counts.api, contextApi);

    const strategy = read('docs/test-strategy.md');
    const strategyUi = Number(strategy.match(/\|\s*UI end to end\s*\|[^|]*\|\s*(\d+)\s*tests/)?.[1]);
    const strategyApiContract = Number(strategy.match(/\|\s*API contract\s*\|[^|]*\|\s*(\d+)\s*failure tests/)?.[1]);
    const strategyApiChain = Number(strategy.match(/\|\s*API chain\s*\|[^|]*\|\s*(\d+)\s*happy-path tests/)?.[1]);
    expectCount(issues, 'docs/test-strategy.md', 'UI test count', counts.ui, strategyUi);
    expectCount(issues, 'docs/test-strategy.md', 'API test count', counts.api, strategyApiContract + strategyApiChain);

    return issues;
}

/** Recursively scans src and tests for forbidden or structurally unsafe patterns. */
export function scanSuite(root) {
    const issues = [];
    function walk(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (entry.name === 'node_modules' || entry.name === 'test-results') {
                    continue;
                }
                walk(full);
                continue;
            }
            if (entry.name.endsWith('.ts')) {
                issues.push(...issuesInFile(full, fs.readFileSync(full, 'utf8')));
            }
        }
    }
    for (const folder of ['src', 'tests']) {
        const dir = path.join(root, folder);
        if (fs.existsSync(dir)) {
            walk(dir);
        }
    }
    return issues;
}

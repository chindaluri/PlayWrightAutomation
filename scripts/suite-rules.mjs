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

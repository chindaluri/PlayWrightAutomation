#!/usr/bin/env node
import fs from 'fs';
import { issuesInFile } from '../../scripts/suite-rules.mjs';

function emit(payload) {
    process.stdout.write(JSON.stringify(payload));
}

let input;
try {
    input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {
    emit({});
    process.exit(0);
}

function collectPaths(value, found) {
    if (!value || typeof value !== 'object') {
        return found;
    }
    for (const key of ['file_path', 'filePath', 'path', 'target_file']) {
        if (typeof value[key] === 'string') {
            found.add(value[key]);
        }
    }
    if (value.tool_input && typeof value.tool_input === 'object') {
        collectPaths(value.tool_input, found);
    }
    return found;
}

const issues = [];
for (const file of collectPaths(input, new Set())) {
    if (!fs.existsSync(file)) {
        continue;
    }
    issues.push(...issuesInFile(file, fs.readFileSync(file, 'utf8')));
}

if (issues.length === 0) {
    emit({});
    process.exit(0);
}

emit({
    additional_context: `Suite guard found framework violations. Fix them before finishing:\n${issues.map(issue => `- ${issue}`).join('\n')}`,
});

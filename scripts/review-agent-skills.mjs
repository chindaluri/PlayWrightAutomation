import fs from 'fs';
import path from 'path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const root = process.cwd();
const strict = process.argv.includes('--strict');
const reviewRoot = path.join(root, '.cursor', 'agent-review');
const skillsRoot = path.join(root, '.cursor', 'skills');
const agentsRoot = path.join(root, '.cursor', 'agents');
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const findings = {
    mustFix: [],
    gaps: [],
    accept: [],
};

function listMarkdown(directory) {
    if (!fs.existsSync(directory)) {
        return [];
    }
    const files = [];
    function walk(current) {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
            const fullPath = path.join(current, entry.name);
            if (entry.isDirectory()) {
                walk(fullPath);
            } else if (entry.name.endsWith('.md')) {
                files.push(path.relative(directory, fullPath));
            }
        }
    }
    walk(directory);
    return files.sort();
}

function readJson(relativePath) {
    const file = path.join(root, relativePath);
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
        findings.mustFix.push(`${relativePath}: invalid JSON (${error.message})`);
        return null;
    }
}

function checkSchema(relativePath) {
    const schema = readJson(relativePath);
    if (!schema) {
        return;
    }
    if (schema.$schema !== 'https://json-schema.org/draft/2020-12/schema') {
        findings.gaps.push(`${relativePath}: schema draft is not JSON Schema 2020-12`);
    }
    if (!schema.title || !schema.type) {
        findings.mustFix.push(`${relativePath}: schema must declare title and type`);
    }
    if (!schema.required || !Array.isArray(schema.required)) {
        findings.gaps.push(`${relativePath}: schema does not declare required fields`);
    }
}

const schemaFiles = [
    '.cursor/agent-review/schemas/agent-result.schema.json',
    '.cursor/agent-review/schemas/scenario-draft.schema.json',
    '.cursor/agent-review/schemas/review-result.schema.json',
    '.cursor/agent-review/schemas/failure-classification.schema.json',
];

for (const schemaFile of schemaFiles) {
    checkSchema(schemaFile);
}

for (const schemaFile of [
    ...schemaFiles,
    '.cursor/agent-review/contracts.schema.json',
    '.cursor/agent-review/schemas/approvals.schema.json',
    '.cursor/agent-review/schemas/runs.schema.json',
    '.cursor/agent-review/schemas/workflows.schema.json',
    '.cursor/agent-review/schemas/benchmark-results.schema.json',
]) {
    const schema = readJson(schemaFile);
    if (schema) {
        try {
            ajv.compile(schema);
        } catch (error) {
            findings.mustFix.push(`${schemaFile}: invalid JSON Schema (${error.message})`);
        }
    }
}

const benchmark = readJson('.cursor/agent-review/benchmark/cases.json');
if (benchmark) {
    const ids = new Set();
    for (const item of benchmark) {
        if (!item.id || !item.category || !item.input || !item.expected || !item.expectedFinding) {
            findings.mustFix.push(`benchmark case is missing required fields: ${JSON.stringify(item)}`);
        }
        if (ids.has(item.id)) {
            findings.mustFix.push(`duplicate benchmark case id: ${item.id}`);
        }
        ids.add(item.id);
        if (!Array.isArray(item.requiredEvidence) || item.requiredEvidence.length === 0) {
            findings.gaps.push(`${item.id}: requiredEvidence is missing or empty`);
        }
    }
}

const skills = listMarkdown(skillsRoot);
const agents = listMarkdown(agentsRoot);
const contractRegistry = readJson('.cursor/agent-review/contracts.json');
if (contractRegistry) {
    const registered = new Set(contractRegistry.roles.map(role => role.name));
    for (const file of skills) {
        const name = file.split(path.sep)[0];
        if (!registered.has(name)) {
            findings.mustFix.push(`.cursor/skills/${file}: no typed agent contract`);
        }
    }
    for (const file of agents) {
        const name = file.replace(/\.md$/, '');
        if (!registered.has(name)) {
            findings.mustFix.push(`.cursor/agents/${file}: no typed agent contract`);
        }
    }
}

findings.accept.push(`${skills.length} skills inventoried`);
findings.accept.push(`${agents.length} agents inventoried`);
findings.accept.push(`${schemaFiles.length} agent-review schemas validated`);
findings.accept.push(`${benchmark?.length ?? 0} benchmark cases validated`);

console.log('# AI skills and agents review');
console.log(`Review root: ${path.relative(root, reviewRoot)}`);
console.log('');
console.log(`Must fix: ${findings.mustFix.length}`);
for (const finding of findings.mustFix) {
    console.log(`- ${finding}`);
}
console.log(`Gaps: ${findings.gaps.length}`);
for (const finding of findings.gaps) {
    console.log(`- ${finding}`);
}
console.log(`Accept: ${findings.accept.length}`);
for (const finding of findings.accept) {
    console.log(`- ${finding}`);
}

if (findings.mustFix.length > 0) {
    console.log('Verdict: NEEDS_WORK');
    if (strict) {
        process.exit(1);
    }
} else {
    console.log('Verdict: PASS');
}

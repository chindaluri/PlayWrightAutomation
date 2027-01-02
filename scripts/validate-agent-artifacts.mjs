/**
 * Validates repository-local agent control-plane JSON files against their
 * JSON Schemas, including contracts, approvals, runs, workflows, security,
 * and benchmark results.
 */
import fs from 'fs';
import path from 'path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const root = process.cwd();
const reviewRoot = path.join(root, '.cursor', 'agent-review');
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const pairs = [
    ['contracts.schema.json', 'contracts.json'],
    ['schemas/approvals.schema.json', 'approvals.json'],
    ['schemas/runs.schema.json', 'runs.json'],
    ['schemas/workflows.schema.json', 'workflows.json'],
    ['schemas/security.schema.json', 'security.json'],
    ['schemas/benchmark-results.schema.json', 'benchmark/results.json'],
];

const issues = [];
for (const [schemaRelative, artifactRelative] of pairs) {
    try {
        const schema = JSON.parse(fs.readFileSync(path.join(reviewRoot, schemaRelative), 'utf8'));
        const artifact = JSON.parse(fs.readFileSync(path.join(reviewRoot, artifactRelative), 'utf8'));
        const validate = ajv.compile(schema);
        if (!validate(artifact)) {
            for (const error of validate.errors ?? []) {
                issues.push(`${artifactRelative}: ${error.instancePath || '/'} ${error.message}`);
            }
        }
    } catch (error) {
        issues.push(`${artifactRelative}: ${error.message}`);
    }
}

if (issues.length) {
    console.log('Agent artifact schemas: FAIL');
    for (const issue of issues) {
        console.log(`- ${issue}`);
    }
    process.exit(1);
}
console.log(`Agent artifact schemas: PASS (${pairs.length} artifacts)`);

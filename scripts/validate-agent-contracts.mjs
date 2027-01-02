/**
 * Validates the typed agent-control contracts against repository roles.
 * Ensures every skill/agent has a contract and required input, output,
 * permission, evidence, and stop-condition declarations.
 */
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const contractFile = path.join(root, '.cursor', 'agent-review', 'contracts.json');
const contracts = JSON.parse(fs.readFileSync(contractFile, 'utf8'));
const issues = [];

const expected = {
    skill: fs.readdirSync(path.join(root, '.cursor', 'skills'))
        .filter(entry => fs.existsSync(path.join(root, '.cursor', 'skills', entry, 'SKILL.md')))
        .sort(),
    agent: fs.readdirSync(path.join(root, '.cursor', 'agents'))
        .filter(entry => entry.endsWith('.md'))
        .map(entry => entry.replace(/\.md$/, ''))
        .sort(),
};

for (const kind of ['skill', 'agent']) {
    const registered = contracts.roles
        .filter(role => role.kind === kind)
        .map(role => role.name)
        .sort();
    for (const name of expected[kind]) {
        if (!registered.includes(name)) {
            issues.push(`${kind} ${name} is missing an agent contract`);
        }
    }
    for (const name of registered) {
        if (!expected[kind].includes(name)) {
            issues.push(`${kind} ${name} has a contract but no repository file`);
        }
    }
}

const roleKeys = contracts.roles.map(role => `${role.kind}:${role.name}`);
for (const key of new Set(roleKeys.filter((key, index) => roleKeys.indexOf(key) !== index))) {
    issues.push(`duplicate contract role: ${key}`);
}

for (const role of contracts.roles) {
    if (!role.input?.schema || !role.input?.requiredFields?.length) {
        issues.push(`${role.name}: input contract is incomplete`);
    }
    if (!role.output?.schema || !role.output?.requiredFields?.length) {
        issues.push(`${role.name}: output contract is incomplete`);
    }
    if (!role.permissions?.length || !role.stopConditions?.length || !role.evidence?.length) {
        issues.push(`${role.name}: permissions, stop conditions, or evidence is incomplete`);
    }
}

if (issues.length > 0) {
    console.log('Agent contracts: FAIL');
    for (const issue of issues) {
        console.log(`- ${issue}`);
    }
    process.exit(1);
}

console.log(`Agent contracts: PASS (${contracts.roles.length} roles)`);

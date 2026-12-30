import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';

const root = process.cwd();
const reviewRoot = path.join(root, '.cursor', 'agent-review');
const [command, ...args] = process.argv.slice(2);

function readJson(name) {
    return JSON.parse(fs.readFileSync(path.join(reviewRoot, name), 'utf8'));
}

function writeJson(name, value) {
    fs.writeFileSync(path.join(reviewRoot, name), `${JSON.stringify(value, null, 2)}\n`);
}

function flag(name) {
    const index = args.indexOf(name);
    return index === -1 ? undefined : args[index + 1];
}

function hash(value) {
    return `sha256:${crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex')}`;
}

function appendAudit(event) {
    const auditFile = path.join(reviewRoot, 'audit.jsonl');
    const lines = fs.existsSync(auditFile)
        ? fs.readFileSync(auditFile, 'utf8').trim().split('\n').filter(Boolean)
        : [];
    const previous = lines.length ? JSON.parse(lines.at(-1)).hash : `sha256:${'0'.repeat(64)}`;
    const record = { ...event, at: new Date().toISOString(), previousHash: previous };
    record.hash = hash(record);
    fs.appendFileSync(auditFile, `${JSON.stringify(record)}\n`);
}

function create() {
    const workflowId = flag('--id');
    const requirementId = flag('--requirement');
    if (!workflowId || !requirementId) {
        throw new Error('usage: agent-orchestrator create --id <id> --requirement <id>');
    }
    const workflows = readJson('workflows.json');
    if (workflows.workflows.some(item => item.workflowId === workflowId)) {
        throw new Error(`workflow ${workflowId} already exists`);
    }
    const record = {
        workflowId,
        requirementId,
        state: 'DRAFTED',
        history: [{ state: 'DRAFTED', at: new Date().toISOString() }],
        stages: [],
        createdAt: new Date().toISOString(),
    };
    workflows.workflows.push(record);
    writeJson('workflows.json', workflows);
    appendAudit({ event: 'workflow-created', workflowId, requirementId });
    console.log(`Workflow ${workflowId}: DRAFTED`);
}

function stage() {
    const workflowId = flag('--id');
    const name = flag('--stage');
    const status = flag('--status') ?? 'completed';
    const evidence = (flag('--evidence') ?? '').split(',').filter(Boolean);
    if (!workflowId || !name) {
        throw new Error('usage: agent-orchestrator stage --id <id> --stage <name> [--status <completed|blocked|failed>] [--evidence <items>]');
    }
    const orchestration = readJson('orchestration.json');
    const workflows = readJson('workflows.json');
    const workflow = workflows.workflows.find(item => item.workflowId === workflowId);
    if (!workflow) {
        throw new Error(`unknown workflowId: ${workflowId}`);
    }
    const required = orchestration.requiredEvidence[name] ?? [];
    const missing = required.filter(item => !evidence.some(value => value.toLowerCase().includes(item.toLowerCase())));
    if (status === 'completed' && missing.length) {
        throw new Error(`missing evidence for ${name}: ${missing.join(', ')}`);
    }
    const stageRecord = {
        name,
        status,
        evidence,
        inputHash: hash({ workflowId, name, previousState: workflow.state }),
        outputHash: hash({ status, evidence }),
        at: new Date().toISOString(),
    };
    workflow.stages.push(stageRecord);
    workflow.updatedAt = stageRecord.at;
    writeJson('workflows.json', workflows);
    appendAudit({ event: 'workflow-stage', workflowId, stage: name, status, evidence });
    console.log(`Workflow ${workflowId}: ${name} ${status}`);
}

function next() {
    const workflowId = flag('--id');
    const workflows = readJson('workflows.json');
    const workflow = workflows.workflows.find(item => item.workflowId === workflowId);
    if (!workflow) {
        throw new Error(`unknown workflowId: ${workflowId}`);
    }
    const orchestrator = readJson('orchestration.json');
    const completed = workflow.stages.filter(item => item.status === 'completed').map(item => item.name);
    const nextStage = orchestrator.sequence.find(item => item !== 'human-approval' && !completed.includes(item))
        ?? 'ready';
    console.log(`Workflow ${workflowId}: next stage ${nextStage}`);
}

function verify() {
    const commands = [
        ['npm', ['run', 'contracts:validate']],
        ['npm', ['run', 'agent:schemas']],
        ['npm', ['run', 'review:agents', '--', '--strict']],
        ['npm', ['run', 'agent:validate']],
        ['npm', ['run', 'agent:evaluate']],
        ['npm', ['run', 'gates']],
        ['npm', ['run', 'typecheck']],
    ];
    for (const [commandName, commandArgs] of commands) {
        execFileSync(commandName, commandArgs, { cwd: root, stdio: 'inherit' });
    }
    console.log('Orchestrator verification: PASS');
}

try {
    if (command === 'create') {
        create();
    } else if (command === 'stage') {
        stage();
    } else if (command === 'next') {
        next();
    } else if (command === 'verify') {
        verify();
    } else {
        throw new Error('commands: create | stage | next | verify');
    }
} catch (error) {
    console.error(error.message);
    process.exit(1);
}

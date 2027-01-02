/**
 * Manages evidence-backed QA agent workflows.
 * Supports workflow creation, stage recording, human approval checks,
 * next-stage selection, draft validation, and aggregate verification.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';

const root = process.cwd();
const reviewRoot = path.join(root, '.cursor', 'agent-review');
const [command, ...args] = process.argv.slice(2);

/** Reads a JSON artifact from the agent-review directory. */
function readJson(name) {
    return JSON.parse(fs.readFileSync(path.join(reviewRoot, name), 'utf8'));
}

/** Writes a formatted JSON artifact to the agent-review directory. */
function writeJson(name, value) {
    fs.writeFileSync(path.join(reviewRoot, name), `${JSON.stringify(value, null, 2)}\n`);
}

/** Reads a command-line flag and its following value. */
function flag(name) {
    const index = args.indexOf(name);
    return index === -1 ? undefined : args[index + 1];
}

/** Produces a stable SHA-256 hash for workflow evidence. */
function hash(value) {
    return `sha256:${crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex')}`;
}

/** Appends a hash-linked event to the local workflow audit log. */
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

/** Creates a new workflow and records its initial DRAFTED state. */
function create() {
    const workflowId = flag('--id');
    const requirementId = flag('--requirement');
    const draftFile = flag('--draft-file');
    if (!workflowId || !requirementId) {
        throw new Error('usage: agent-orchestrator create --id <id> --requirement <id> [--draft-file <docs/file.md>]');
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
    if (draftFile) {
        validateDraftFile(draftFile);
        record.draftFile = draftFile;
    }
    workflows.workflows.push(record);
    writeJson('workflows.json', workflows);
    appendAudit({ event: 'workflow-created', workflowId, requirementId });
    console.log(`Workflow ${workflowId}: DRAFTED`);
}

/** Records a workflow stage, evidence, approval, and resulting state. */
function stage() {
    const workflowId = flag('--id');
    const name = flag('--stage');
    const status = flag('--status') ?? 'completed';
    const evidence = (flag('--evidence') ?? '').split(',').filter(Boolean);
    const draftFile = flag('--draft-file');
    const approvalId = flag('--approval');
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
    if (name === 'test-designer') {
        const selectedDraftFile = draftFile ?? workflow.draftFile;
        if (!selectedDraftFile) {
            throw new Error('test-designer requires --draft-file <docs/file.md>');
        }
        validateDraftFile(selectedDraftFile);
        workflow.draftFile = selectedDraftFile;
        evidence.push(`draft file ${selectedDraftFile}`);
    }
    if (name === 'human-approval') {
        if (!approvalId) {
            throw new Error('human-approval requires --approval <approval-id>');
        }
        const approvals = readJson('approvals.json');
        if (!approvals.approvals.some(item => item.approvalId === approvalId)) {
            throw new Error(`unknown approvalId: ${approvalId}`);
        }
        workflow.approvalId = approvalId;
        evidence.push(`approval ID ${approvalId}`);
    }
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
    if (status === 'completed') {
        workflow.state = name === 'test-designer'
            ? 'AWAITING_APPROVAL'
            : name === 'human-approval'
                ? 'APPROVED'
                : name === 'quality-verifier'
                    ? 'REVIEWING'
                    : name === 'test-reviewer'
                        ? 'READY'
                        : workflow.state;
    } else {
        workflow.state = status === 'blocked' ? 'BLOCKED' : 'FAILED';
    }
    workflow.history.push({ state: workflow.state, at: stageRecord.at });
    workflow.updatedAt = stageRecord.at;
    writeJson('workflows.json', workflows);
    appendAudit({ event: 'workflow-stage', workflowId, stage: name, status, evidence });
    console.log(`Workflow ${workflowId}: ${name} ${status}`);
}

/** Validates that a test-designer draft exists and contains the scenario table. */
function validateDraftFile(relativePath) {
    if (!relativePath.startsWith('docs/') || !relativePath.endsWith('.md')) {
        throw new Error('draft file must be a Markdown file under docs/');
    }
    const absolutePath = path.join(root, relativePath);
    if (!fs.existsSync(absolutePath)) {
        throw new Error(`draft file does not exist: ${relativePath}`);
    }
    const content = fs.readFileSync(absolutePath, 'utf8');
    const requiredHeaders = ['| ID |', '| Journey |', '| Level |', '| Risk |', '| Path |', '| Expected result |'];
    const missing = requiredHeaders.filter(header => !content.includes(header));
    if (missing.length) {
        throw new Error(`draft file is missing scenario table headers: ${missing.join(', ')}`);
    }
}

/** Reports the next workflow stage and checks stage prerequisites. */
function next() {
    const workflowId = flag('--id');
    const workflows = readJson('workflows.json');
    const workflow = workflows.workflows.find(item => item.workflowId === workflowId);
    if (!workflow) {
        throw new Error(`unknown workflowId: ${workflowId}`);
    }
    const orchestrator = readJson('orchestration.json');
    const completed = workflow.stages.filter(item => item.status === 'completed').map(item => item.name);
    const pending = orchestrator.sequence.find(item => item !== 'human-approval' && !completed.includes(item));
    const nextStage = pending ?? 'ready';
    if (nextStage === 'explore-journey' && !workflow.draftFile) {
        throw new Error('test-designer draft file is required before review');
    }
    if (nextStage === 'derive-tests' && !workflow.approvalId) {
        throw new Error('human approval is required before derive-tests');
    }
    const required = orchestrator.requiredEvidence[nextStage] ?? [];
    const latest = workflow.stages.filter(item => item.name === nextStage).at(-1);
    if (latest?.status === 'completed') {
        throw new Error(`stage ${nextStage} is already completed`);
    }
    if (nextStage === 'ready' && required.length) {
        throw new Error(`missing evidence for ready state`);
    }
    console.log(`Workflow ${workflowId}: next stage ${nextStage}`);
}

/** Runs the repository's complete agent and test-control verification set. */
function verify() {
    const commands = [
        ['npm', ['run', 'contracts:validate']],
        ['npm', ['run', 'agent:schemas']],
        ['npm', ['run', 'review:agents', '--', '--strict']],
        ['npm', ['run', 'agent:validate']],
        ['npm', ['run', 'agent:evaluate']],
        ['npm', ['run', 'agent:security']],
        ['npm', ['run', 'agent:verify-audit']],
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

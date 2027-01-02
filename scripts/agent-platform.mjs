/**
 * Local agent-control-plane CLI.
 * Records approvals, runs, workflows, evaluations, healing decisions,
 * security checks, observability, and hash-chain audit verification.
 *
 * This is a repository-local prototype; it is not a production security
 * boundary or externally immutable audit system.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { scanSuite } from './suite-rules.mjs';

const root = process.cwd();
const reviewRoot = path.join(root, '.cursor', 'agent-review');
const [command, ...args] = process.argv.slice(2);

/** Reads a JSON state artifact from the agent-review directory. */
function readJson(relativePath) {
    return JSON.parse(fs.readFileSync(path.join(reviewRoot, relativePath), 'utf8'));
}

/** Writes a formatted JSON state artifact. */
function writeJson(relativePath, value) {
    fs.writeFileSync(path.join(reviewRoot, relativePath), `${JSON.stringify(value, null, 2)}\n`);
}

/** Reads a command-line flag and its following value. */
function flag(name) {
    const index = args.indexOf(name);
    return index === -1 ? undefined : args[index + 1];
}

/** Produces a stable SHA-256 hash for state and audit records. */
function hash(value) {
    return `sha256:${crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex')}`;
}

/** Appends a hash-linked event to the local audit log. */
function appendAudit(event) {
    const auditFile = path.join(reviewRoot, 'audit.jsonl');
    const lines = fs.existsSync(auditFile)
        ? fs.readFileSync(auditFile, 'utf8').trim().split('\n').filter(Boolean)
        : [];
    const last = lines.length ? JSON.parse(lines.at(-1)) : null;
    const previousHash = last?.hash ?? `sha256:${'0'.repeat(64)}`;
    const record = {
        ...event,
        at: new Date().toISOString(),
        previousHash,
    };
    record.hash = hash(record);
    fs.appendFileSync(auditFile, `${JSON.stringify(record)}\n`);
}

/** Validates required state files, references, and suite rules. */
function validateState() {
    const required = ['approvals.json', 'runs.json', 'workflows.json', 'policies.json', 'permissions.json', 'evaluation.json', 'security.json', 'rollout.json'];
    const issues = [];
    for (const file of required) {
        try {
            readJson(file);
        } catch (error) {
            issues.push(`${file}: ${error.message}`);
        }
    }
    const approvals = readJson('approvals.json');
    const runs = readJson('runs.json');
    const workflows = readJson('workflows.json');
    const approvalIds = new Set(approvals.approvals.map(item => item.approvalId));
    for (const run of runs.runs) {
        if (run.approvalId && !approvalIds.has(run.approvalId)) {
            issues.push(`run ${run.runId}: unknown approvalId ${run.approvalId}`);
        }
    }
    for (const workflow of workflows.workflows) {
        if (workflow.approvalId && !approvalIds.has(workflow.approvalId)) {
            issues.push(`workflow ${workflow.workflowId}: unknown approvalId ${workflow.approvalId}`);
        }
    }
    const suiteIssues = scanSuite(root);
    issues.push(...suiteIssues);
    if (issues.length) {
        console.log('Agent platform: NEEDS_WORK');
        for (const issue of issues) {
            console.log(`- ${issue}`);
        }
        process.exit(1);
    }
    console.log(`Agent platform: PASS (${required.length} state files, ${approvals.approvals.length} approvals, ${runs.runs.length} runs, ${workflows.workflows.length} workflows)`);
}

/** Records a human approval and appends it to the audit log. */
function approve() {
    const approvalId = flag('--id');
    const requirementId = flag('--requirement');
    const scenarioIds = (flag('--scenarios') ?? '').split(',').filter(Boolean);
    const approvedBy = flag('--by');
    const sourceCommit = flag('--commit');
    const policyVersion = flag('--policy');
    if (!approvalId || !requirementId || scenarioIds.length === 0 || !approvedBy || !sourceCommit || !policyVersion) {
        throw new Error('usage: agent-platform approve --id <id> --requirement <id> --scenarios <ids> --by <person> --commit <sha> --policy <version>');
    }
    const state = readJson('approvals.json');
    if (state.approvals.some(item => item.approvalId === approvalId)) {
        throw new Error(`approval ${approvalId} already exists`);
    }
    const approval = {
        approvalId,
        requirementId,
        scenarioIds,
        approvedBy,
        approvedAt: new Date().toISOString(),
        sourceCommit,
        policyVersion,
    };
    const approvalHash = hash(approval);
    state.approvals.push({ ...approval, approvalHash });
    writeJson('approvals.json', state);
    appendAudit({ event: 'approval-recorded', approvalId, approvalHash });
    console.log(`Approval recorded: ${approvalId}`);
}

/** Records the start of an agent run and its input hash. */
function startRun() {
    const runId = flag('--id');
    const agent = flag('--agent');
    const approvalId = flag('--approval');
    const input = flag('--input') ?? '';
    const policyVersion = flag('--policy') ?? '1.0.0';
    if (!runId || !agent) {
        throw new Error('usage: agent-platform run --id <id> --agent <name> [--approval <id>] [--input <text>] [--policy <version>]');
    }
    const state = readJson('runs.json');
    const approvals = readJson('approvals.json');
    if (approvalId && !approvals.approvals.some(item => item.approvalId === approvalId)) {
        throw new Error(`unknown approvalId: ${approvalId}`);
    }
    state.runs.push({
        runId,
        agent,
        approvalId,
        policyVersion,
        status: 'running',
        inputHash: hash(input),
        startedAt: new Date().toISOString(),
        evidence: [],
        warnings: [],
    });
    writeJson('runs.json', state);
    appendAudit({ event: 'run-started', runId, agent, approvalId: approvalId ?? null });
    console.log(`Run recorded: ${runId}`);
}

/** Records completion, blocking, or failure of an existing agent run. */
function finishRun() {
    const runId = flag('--id');
    const status = flag('--status');
    const output = flag('--output') ?? '';
    const allowed = ['completed', 'blocked', 'failed'];
    if (!runId || !allowed.includes(status)) {
        throw new Error('usage: agent-platform finish-run --id <id> --status <completed|blocked|failed> [--output <text>]');
    }
    const state = readJson('runs.json');
    const run = state.runs.find(item => item.runId === runId);
    if (!run) {
        throw new Error(`unknown runId: ${runId}`);
    }
    if (run.status !== 'running') {
        throw new Error(`run ${runId} is already ${run.status}`);
    }
    run.status = status;
    run.finishedAt = new Date().toISOString();
    run.outputHash = hash(output);
    writeJson('runs.json', state);
    appendAudit({ event: 'run-finished', runId, status, outputHash: run.outputHash });
    console.log(`Run ${runId}: ${status}`);
}

/** Applies an allowed state transition to a workflow. */
function transition() {
    const workflowId = flag('--id');
    const state = flag('--state');
    const approvalId = flag('--approval');
    const allowed = ['DRAFTED', 'AWAITING_APPROVAL', 'APPROVED', 'EXPLORING', 'GENERATING', 'VERIFYING', 'REVIEWING', 'HEALING', 'READY', 'BLOCKED', 'FAILED'];
    if (!workflowId || !allowed.includes(state)) {
        throw new Error(`usage: agent-platform workflow --id <id> --state <${allowed.join('|')}> [--approval <id>]`);
    }
    const workflows = readJson('workflows.json');
    const approvals = readJson('approvals.json');
    if (approvalId && !approvals.approvals.some(item => item.approvalId === approvalId)) {
        throw new Error(`unknown approvalId: ${approvalId}`);
    }
    const existing = workflows.workflows.find(item => item.workflowId === workflowId);
    const transitions = {
        DRAFTED: ['AWAITING_APPROVAL', 'BLOCKED', 'FAILED'],
        AWAITING_APPROVAL: ['APPROVED', 'BLOCKED', 'FAILED'],
        APPROVED: ['EXPLORING', 'GENERATING', 'BLOCKED', 'FAILED'],
        EXPLORING: ['GENERATING', 'BLOCKED', 'FAILED'],
        GENERATING: ['VERIFYING', 'BLOCKED', 'FAILED'],
        VERIFYING: ['REVIEWING', 'HEALING', 'BLOCKED', 'FAILED'],
        REVIEWING: ['READY', 'HEALING', 'BLOCKED', 'FAILED'],
        HEALING: ['VERIFYING', 'BLOCKED', 'FAILED'],
        READY: [],
        BLOCKED: ['DRAFTED', 'FAILED'],
        FAILED: [],
    };
    if (existing && !transitions[existing.state]?.includes(state)) {
        throw new Error(`invalid workflow transition: ${existing.state} -> ${state}`);
    }
    const record = existing ?? {
        workflowId,
        approvalId,
        state,
        history: [],
        createdAt: new Date().toISOString(),
    };
    record.approvalId = approvalId ?? record.approvalId;
    record.state = state;
    record.updatedAt = new Date().toISOString();
    record.history.push({ state, at: record.updatedAt });
    if (!existing) {
        workflows.workflows.push(record);
    }
    writeJson('workflows.json', workflows);
    appendAudit({ event: 'workflow-transition', workflowId, state, approvalId: record.approvalId ?? null });
    console.log(`Workflow ${workflowId}: ${state}`);
}

/** Compares benchmark results with expected findings and evidence thresholds. */
function evaluate() {
    const benchmark = readJson('benchmark/cases.json');
    const resultsFile = flag('--results') ?? 'benchmark/results.json';
    const resultData = readJson(resultsFile);
    const thresholds = readJson('evaluation.json').thresholds;
    const ids = new Set();
    const resultById = new Map(resultData.results.map(item => [item.id, item]));
    const issues = [];
    let passed = 0;
    for (const item of benchmark) {
        if (ids.has(item.id)) {
            issues.push(`duplicate benchmark id: ${item.id}`);
        }
        ids.add(item.id);
        if (!item.expectedFinding || !item.requiredEvidence?.length) {
            issues.push(`${item.id}: incomplete benchmark case`);
        }
        const result = resultById.get(item.id);
        if (!result) {
            issues.push(`${item.id}: missing benchmark result`);
            continue;
        }
        if (result.actual !== item.expected || result.actualFinding !== item.expectedFinding) {
            issues.push(`${item.id}: expected ${item.expected}/${item.expectedFinding}, received ${result.actual}/${result.actualFinding}`);
        }
        if (!item.requiredEvidence.every(evidence => result.evidence.includes(evidence))) {
            issues.push(`${item.id}: required evidence is missing`);
        }
        if (result.passed) {
            passed += 1;
        }
    }
    const accuracy = benchmark.length === 0 ? 0 : passed / benchmark.length * 100;
    if (accuracy < thresholds.failureClassificationAccuracy) {
        issues.push(`benchmark accuracy ${accuracy.toFixed(1)}% is below ${thresholds.failureClassificationAccuracy}%`);
    }
    if (issues.length) {
        console.log('Agent evaluation: NEEDS_WORK');
        for (const issue of issues) {
            console.log(`- ${issue}`);
        }
        process.exit(1);
    }
    console.log(`Agent evaluation: PASS (${passed}/${benchmark.length} cases, ${accuracy.toFixed(1)}% accuracy)`);
    console.log(`Promotion thresholds: ${JSON.stringify(thresholds)}`);
}

/** Returns the prescribed handling route for a failure classification. */
function routeFailure() {
    const classification = flag('--classification');
    const routes = {
        flake: 'report only; do not edit or weaken the test',
        environment: 'stop; rerun once under policy; do not edit',
        'test defect': 'hand to suite-healer with one observed cause; maximum three attempts',
        'product defect': 'stop; require human reproduction before filing or labeling',
    };
    if (!routes[classification]) {
        throw new Error('usage: agent-platform route-failure --classification "flake|environment|test defect|product defect"');
    }
    console.log(`Failure route: ${routes[classification]}`);
}

/** Enforces bounded-healing limits and forbidden repair actions. */
function healingCheck() {
    const attempts = Number(flag('--attempt') ?? 0);
    const assertionDeleted = flag('--assertion-deleted') === 'true';
    const testHidden = flag('--test-hidden') === 'true';
    if (attempts > 3) {
        console.log('Healing: BLOCKED (maximum attempts exceeded)');
        process.exit(1);
    }
    if (assertionDeleted || testHidden) {
        console.log('Healing: BLOCKED (assertion deletion or hidden test is forbidden)');
        process.exit(1);
    }
    console.log('Healing: ALLOWED (within bounded-healing policy)');
}

/** Prints approval, run, and workflow observability counts. */
function observe() {
    const approvals = readJson('approvals.json').approvals;
    const runs = readJson('runs.json').runs;
    const workflows = readJson('workflows.json').workflows;
    const completed = runs.filter(run => run.status === 'completed').length;
    const blocked = runs.filter(run => run.status === 'blocked').length;
    const failed = runs.filter(run => run.status === 'failed').length;
    console.log('# Agent observability');
    console.log(`Approvals: ${approvals.length}`);
    console.log(`Runs: ${runs.length}; completed: ${completed}; blocked: ${blocked}; failed: ${failed}`);
    console.log(`Workflows: ${workflows.length}`);
    console.log(`Ready workflows: ${workflows.filter(item => item.state === 'READY').length}`);
}

/** Checks control-plane state for forbidden sensitive or unsafe patterns. */
function securityAudit() {
    const config = readJson('security.json');
    const forbidden = config.forbiddenPatterns;
    const files = [
        path.join(reviewRoot, 'approvals.json'),
        path.join(reviewRoot, 'runs.json'),
        path.join(reviewRoot, 'workflows.json'),
        path.join(root, '.cursor', 'agent-review', 'audit.jsonl'),
    ];
    const issues = [];
    for (const file of files) {
        const text = fs.readFileSync(file, 'utf8');
        for (const pattern of forbidden) {
            if (text.includes(pattern)) {
                issues.push(`${path.relative(root, file)} contains forbidden pattern ${pattern}`);
            }
        }
    }
    if (issues.length) {
        console.log('Security audit: NEEDS_WORK');
        for (const issue of issues) {
            console.log(`- ${issue}`);
        }
        process.exit(1);
    }
    console.log('Security audit: PASS');
}

/** Checks whether required controls permit production rollout. */
function productionCheck() {
    const config = readJson('security.json');
    const rollout = readJson('rollout.json');
    const required = [
        'promptOutputRedaction',
        'externalImmutableAuditStorage',
        'networkEgressAllowlist',
        'runtimePermissionEnforcement',
        'sandboxedExecution',
        'signedApprovals',
    ];
    const blockers = required.filter(name => config.controls[name]?.status !== 'implemented');
    if (rollout.killSwitch !== false) {
        blockers.push('kill switch is active');
    }
    if (rollout.mode === 'autonomous') {
        blockers.push('autonomous rollout is not approved');
    }
    if (blockers.length) {
        console.log('Production readiness: BLOCKED');
        for (const blocker of blockers) {
            console.log(`- ${blocker}`);
        }
        process.exit(1);
    }
    console.log('Production readiness: PASS');
}

/** Verifies that every local audit event links correctly to the previous event. */
function verifyAudit() {
    const auditFile = path.join(reviewRoot, 'audit.jsonl');
    const lines = fs.existsSync(auditFile)
        ? fs.readFileSync(auditFile, 'utf8').trim().split('\n').filter(Boolean)
        : [];
    let previous = `sha256:${'0'.repeat(64)}`;
    for (let index = 0; index < lines.length; index += 1) {
        const event = JSON.parse(lines[index]);
        if (event.previousHash !== previous) {
            throw new Error(`audit chain broken at line ${index + 1}`);
        }
        const storedHash = event.hash;
        const eventHash = hash({ ...event, hash: undefined });
        if (storedHash !== eventHash) {
            throw new Error(`audit event hash mismatch at line ${index + 1}`);
        }
        previous = storedHash;
    }
    console.log(`Audit chain: PASS (${lines.length} events)`);
}

try {
    if (command === 'validate') {
        validateState();
    } else if (command === 'approve') {
        approve();
    } else if (command === 'run') {
        startRun();
    } else if (command === 'finish-run') {
        finishRun();
    } else if (command === 'workflow') {
        transition();
    } else if (command === 'evaluate') {
        evaluate();
    } else if (command === 'route-failure') {
        routeFailure();
    } else if (command === 'healing-check') {
        healingCheck();
    } else if (command === 'observe') {
        observe();
    } else if (command === 'security-audit') {
        securityAudit();
    } else if (command === 'production-check') {
        productionCheck();
    } else if (command === 'verify-audit') {
        verifyAudit();
    } else {
        throw new Error('commands: validate | approve | run | workflow | evaluate | route-failure | healing-check | observe | security-audit | production-check');
    }
} catch (error) {
    console.error(error.message);
    process.exit(1);
}

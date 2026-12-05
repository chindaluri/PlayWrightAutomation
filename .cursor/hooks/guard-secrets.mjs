#!/usr/bin/env node
import fs from 'fs';

function emit(payload) {
    process.stdout.write(JSON.stringify(payload));
}

let input;
try {
    input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {
    emit({
        permission: 'deny',
        user_message: 'Blocked a shell command because the secret check could not read it.',
        agent_message: 'The secret-guard hook received invalid JSON and denied the command.',
    });
    process.exit(0);
}

const command = String(input.command ?? '');
const blocked = [
    /(^|[;&|]\s*)(cat|less|more|head|tail|bat)\s+\S*\.env\b/,
    /(^|[;&|]\s*)\.\s+\S*\.env\b/,
    /\bsource\s+\S*\.env\b/,
    /\b(echo|printf)\b[^\n]*ECOM_USER_PASSWORD\b/,
    /\bgit\s+add\b[^\n]*\.env\b/,
    /\bgit\s+add\b[^\n]*account\.json\b/,
];

if (blocked.some(pattern => pattern.test(command))) {
    emit({
        permission: 'deny',
        user_message: 'Blocked a command that could print or commit shopper credentials.',
        agent_message: 'Do not read .env, print ECOM_USER_PASSWORD, or stage src/data/account.json. Tests load credentials themselves.',
    });
    process.exit(0);
}

emit({ permission: 'allow' });

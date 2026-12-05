import fs from 'fs';
import path from 'path';

/**
 * Shopper and site settings.
 * Values already in the environment win. Otherwise keys are read from .env.
 * ECOM_BASE_URL — origin of Let's Shop. Default: https://rahulshettyacademy.com
 * ECOM_USER_EMAIL — shopper email. Fallback: src/data/account.json, then account.example.json.
 * ECOM_USER_PASSWORD — required. .env or gitignored src/data/account.json. Never committed.
 * ECOM_PRODUCT_NAME — catalog item. Fallback: productName from the account file.
 * ECOM_PASS_ARTIFACTS — on (default) records a trace, screenshot, and video for passing tests.
 *   Set to off to keep those only for failures. Failures always keep them. CI sets off.
 */

type StoredAccount = {
    username?: string;
    password?: string;
    productName?: string;
};

function loadDotEnv(): void {
    const file = path.join(process.cwd(), '.env');
    if (!fs.existsSync(file)) {
        return;
    }
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
            continue;
        }
        const eq = trimmed.indexOf('=');
        if (eq <= 0) {
            continue;
        }
        const key = trimmed.slice(0, eq).trim();
        let value = trimmed.slice(eq + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        if (process.env[key] === undefined) {
            process.env[key] = value;
        }
    }
}

function readStoredAccount(): StoredAccount {
    const local = path.join(process.cwd(), 'src', 'data', 'account.json');
    const example = path.join(process.cwd(), 'src', 'data', 'account.example.json');
    const file = fs.existsSync(local) ? local : example;
    const accounts = JSON.parse(fs.readFileSync(file, 'utf8')) as StoredAccount[];
    return accounts[0] ?? {};
}

function required(name: string, fallbackValue: string | undefined): string {
    const value = process.env[name]?.trim() || fallbackValue?.trim() || '';
    if (!value) {
        throw new Error(`${name} is not set. Add it to .env or to gitignored src/data/account.json.`);
    }
    return value;
}

function fromEnv(name: string, fallbackValue: string): string {
    const value = process.env[name]?.trim();
    return value ? value : fallbackValue;
}

function flagEnabled(name: string, defaultOn: boolean): boolean {
    const value = process.env[name]?.trim().toLowerCase();
    if (!value) {
        return defaultOn;
    }
    if (value === '0' || value === 'off' || value === 'false' || value === 'no') {
        return false;
    }
    if (value === '1' || value === 'on' || value === 'true' || value === 'yes') {
        return true;
    }
    return defaultOn;
}

loadDotEnv();
const account = readStoredAccount();
const baseURL = fromEnv('ECOM_BASE_URL', 'https://rahulshettyacademy.com').replace(/\/$/, '');

export const env = {
    baseURL,
    apiURL: baseURL,
    clientURL: `${baseURL}/client`,
    ordersUrl: `${baseURL}/client/dashboard/myorders`,
    email: required('ECOM_USER_EMAIL', account.username),
    password: required('ECOM_USER_PASSWORD', account.password),
    defaultProductName: fromEnv('ECOM_PRODUCT_NAME', account.productName ?? 'ZARA COAT 3'),
    passArtifacts: flagEnabled('ECOM_PASS_ARTIFACTS', true),
};

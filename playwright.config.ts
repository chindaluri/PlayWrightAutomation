import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export default defineConfig({
    testDir: './tests',
    testMatch: '**/*.spec.ts',
    outputDir: 'test-results',
    timeout: 60_000,
    expect: {
        timeout: 10_000,
    },
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['json', { outputFile: 'test-results/results.json' }],
    ],
    use: {
        baseURL: `${env.clientURL}/`,
        actionTimeout: 15_000,
        navigationTimeout: 30_000,
        headless: true,
        screenshot: env.passArtifacts ? 'on' : 'only-on-failure',
        trace: env.passArtifacts ? 'on' : 'retain-on-failure',
        video: env.passArtifacts ? 'on' : 'retain-on-failure',
    },
    projects: [
        {
            name: 'ui',
            testDir: './tests/ui',
            fullyParallel: false,
            workers: 1,
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'api',
            testDir: './tests/api',
            fullyParallel: false,
        },
    ],
});
